import type {
	IDataObject,
	IExecuteFunctions,
	IHookFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	IWebhookFunctions,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeOperationError } from 'n8n-workflow';

type MaytapiContext = IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions | IWebhookFunctions;

/**
 * Tüm Maytapi API çağrıları buradan geçer.
 * URL: https://api.maytapi.com/api/{productId}{endpoint}, token `x-maytapi-key` başlığında (credential authenticate ile eklenir).
 * binary=true ise cevap Buffer olarak döner (QR kodu, ekran görüntüsü gibi görsel uçlar).
 */
export async function makeApiRequest(
	this: MaytapiContext,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject | IDataObject[] = {},
	qs: IDataObject = {},
	binary = false,
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> {
	const credentials = await this.getCredentials('maytapiApi');

	if (!credentials) {
		throw new NodeOperationError(this.getNode(), 'No credentials got returned!');
	}

	const options: IHttpRequestOptions = {
		method,
		url: `https://api.maytapi.com/api/${credentials.productId as string}${endpoint}`,
		qs,
		headers: {
			'Content-Type': 'application/json',
		},
	};

	if (binary) {
		options.encoding = 'arraybuffer';
	} else {
		options.json = true;
	}

	// GET isteklerinde boş gövde gönderme
	if (method !== 'GET' || (Array.isArray(body) ? body.length : Object.keys(body).length)) {
		options.body = body;
	}

	// Maytapi bazı hata mesajlarına API token'ını ekliyor (ör. "...listPhones?token=..."); hata ekranına
	// ve çalıştırma geçmişine token sızmasın diye hata içeriklerinde token gizlenir.
	const token = String(credentials.token ?? '');
	const redact = <T>(value: T): T => {
		if (!token || value === undefined || value === null) return value;
		return JSON.parse(JSON.stringify(value).split(token).join('***')) as T;
	};

	let response;
	try {
		response = await this.helpers.httpRequestWithAuthentication.call(this, 'maytapiApi', options);
	} catch (error) {
		if (error.code === 'ECONNREFUSED') {
			throw new NodeOperationError(this.getNode(), 'Could not connect to Maytapi API. Please check your internet connection.');
		}

		// n8n hatayı farklı biçimlerde sarabiliyor (httpCode string olabilir, API gövdesi cause içinde olabilir)
		const rawStatus = error.response?.status ?? error.response?.statusCode ?? error.cause?.response?.status ?? error.httpCode;
		const statusCode = rawStatus !== undefined && rawStatus !== null ? Number(rawStatus) : undefined;
		const httpCode = statusCode ? String(statusCode) : undefined;

		let errorBody = error.response?.data ?? error.response?.body ?? error.cause?.response?.data ?? error.cause?.response?.body;
		// Binary isteklerde hata gövdesi de ham bayt olarak gelir; metne çevrilir
		if (errorBody instanceof ArrayBuffer || Buffer.isBuffer(errorBody)) {
			errorBody = Buffer.from(errorBody as ArrayBuffer).toString('utf8');
		}
		if (typeof errorBody === 'string') {
			try {
				errorBody = JSON.parse(errorBody);
			} catch {
				errorBody = errorBody ? { message: errorBody } : undefined;
			}
		}
		errorBody = redact(errorBody);

		// Maytapi'nin açıklayıcı mesajı (ör. "You dont own the phone[...]"), token gizlenmiş olarak
		const apiMessage: string | undefined = errorBody?.message ?? (error.description ? redact(String(error.description)) : undefined);

		if (statusCode === 401) {
			throw new NodeOperationError(this.getNode(), 'Invalid credentials. Please check your Product ID and Token.', {
				description: apiMessage,
			});
		}

		if (statusCode === 429) {
			throw new NodeOperationError(this.getNode(), 'Rate limit exceeded. Please try again later.', {
				description: apiMessage,
			});
		}

		if (apiMessage) {
			throw new NodeApiError(this.getNode(), (errorBody ?? { message: apiMessage }) as JsonObject, {
				message: apiMessage,
				description: errorBody?.description || 'Check your credentials and parameters',
				httpCode,
			});
		}

		if (statusCode === 403) {
			throw new NodeOperationError(this.getNode(), 'Access denied. Please check your permissions.');
		}

		// Ham hata nesnesi istek başlıklarını (token) içerebilir; yalnız gizlenmiş mesaj aktarılır
		throw new NodeApiError(this.getNode(), { message: redact(String(error.message ?? 'Unknown error')) } as JsonObject, {
			httpCode,
		});
	}

	if (binary) {
		return Buffer.from(response as ArrayBuffer);
	}

	// Yalnız mesajlı gerçek hatalarda fırlat; { success:false, data:null } gibi mesajsız
	// cevaplar (örneğin getCalls/{callId} bulunamadı) olduğu gibi çıktı olarak döner
	if (response?.success === false && response.message) {
		const safeResponse = redact(response);
		throw new NodeApiError(this.getNode(), safeResponse as JsonObject, {
			message: safeResponse.message,
			httpCode: String(safeResponse.status || 400),
		});
	}

	return response;
}

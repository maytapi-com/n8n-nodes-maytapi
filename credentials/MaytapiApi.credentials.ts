import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class MaytapiApi implements ICredentialType {
	name = 'maytapiApi';

	displayName = 'Maytapi API';

	icon: Icon = { light: 'file:../nodes/Maytapi/maytapi.svg', dark: 'file:../nodes/Maytapi/maytapi.svg' };

	documentationUrl = 'https://maytapi.com/whatsapp-api-documentation';

	properties: INodeProperties[] = [
		{
			displayName: 'Product ID',
			name: 'productId',
			type: 'string',
			default: '',
			placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
			description: 'Your Maytapi product ID. You can find it at https://console.maytapi.com/settings/token',
			required: true,
		},
		{
			displayName: 'Token',
			name: 'token',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			placeholder: 'Your API Token',
			description: 'Your Maytapi API token. You can find it at https://console.maytapi.com/settings/token',
			required: true,
		},
		{
			displayName: 'Phone ID',
			name: 'phoneId',
			type: 'string',
			default: '',
			placeholder: 'Enter your phone ID',
			description: 'The default phone ID to use for operations. You can override this in individual nodes.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-maytapi-key': '={{$credentials.token}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '=https://api.maytapi.com/api/{{$credentials.productId}}',
			url: '/product',
			method: 'GET',
		},
	};
}

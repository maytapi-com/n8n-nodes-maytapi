import type {
	IDataObject,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

// Maytapi webhook body (only the fields used here)
interface MaytapiWebhookMessage {
	id?: string;
	type?: string;
	subtype?: string;
	text?: string;
	fromMe?: boolean;
	participant?: string;
	storyId?: string;
}

interface MaytapiAck {
	ackCode?: number;
	ackType?: string;
	chatId?: string;
	msgId?: string;
	rxid?: string;
	time?: number;
}

interface MaytapiWebhookBody {
	type?: string;
	phone_id?: string | number;
	message?: MaytapiWebhookMessage;
	user?: { id?: string; phone?: string; name?: string };
	receiver?: string;
	conversation?: string;
	conversation_name?: string;
	timestamp?: number;
	ack?: { id?: string; status?: string; timestamp?: number };
	data?: MaytapiAck[];
}

export class MaytapiTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Maytapi Trigger',
		name: 'maytapiTrigger',
		icon: { light: 'file:maytapi.svg', dark: 'file:maytapi.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["events"].join(", ")}}',
		description: 'Handle Maytapi events via webhooks',
		defaults: {
			name: 'Maytapi Trigger',
		},
		codex: {
			categories: ['Communication'],
			alias: ['WhatsApp'],
			resources: {
				primaryDocumentation: [{ url: 'https://maytapi.com/whatsapp-api-documentation' }],
				credentialDocumentation: [{ url: 'https://console.maytapi.com/settings/token' }],
			},
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'maytapiApi',
				required: true,
			},
		],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName:
					'Copy the Production URL above and set it as the webhook URL of your product or phone in the <a href="https://console.maytapi.com/" target="_blank">Maytapi console</a>, then activate the workflow.',
				name: 'webhookNotice',
				type: 'notice',
				default: '',
			},
			{
				displayName: 'Events',
				name: 'events',
				type: 'multiOptions',
				options: [
					{
						name: 'Call Events',
						value: 'call',
						description: 'Triggers on incoming/outgoing call events',
					},
					{
						name: 'Group Member Events',
						value: 'group',
						description: 'Triggers when someone joins/leaves groups, group settings change',
					},
					{
						name: 'Message Event',
						value: 'message',
						description: 'Triggers when a new message is received or sent',
					},
					{
						name: 'Message Status (ACK)',
						value: 'ack',
						description: 'Triggers when message delivery status changes (sent, delivered, read)',
					},
					{
						name: 'Story Events',
						value: 'story',
						description: 'Triggers when contacts post new stories',
					},
				],
				default: ['message'],
				required: true,
				description: 'Select which events should trigger this webhook',
			},
		],
	};

	// The webhook URL is not registered on Maytapi automatically: users set the n8n URL on their
	// product or phone in the Maytapi console, so existing webhook settings never change silently.
	// The lifecycle methods therefore make no requests to Maytapi.
	webhookMethods = {
		default: {
			async checkExists(): Promise<boolean> {
				// The webhook is set by the user in the Maytapi console; n8n does not need to call create()
				return true;
			},
			async create(): Promise<boolean> {
				return true;
			},
			async delete(): Promise<boolean> {
				// The webhook setting on Maytapi is left untouched
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const bodyData = this.getBodyData() as MaytapiWebhookBody;
		const events = this.getNodeParameter('events') as string[];

		// Determine the event type
		let eventType: string | undefined;

		if (bodyData.type === 'message') {
			// Classify messages by subtype / storyId
			if (bodyData.message?.subtype && bodyData.message.subtype.includes('group/')) {
				eventType = 'group'; // group/invite, group/leave, group/add, etc.
			} else if (bodyData.message?.subtype && bodyData.message.subtype.includes('call/')) {
				eventType = 'call'; // call/miss, call/incoming, call/outgoing, etc.
			} else if (bodyData.message?.storyId) {
				eventType = 'story'; // Story events: message.storyId is present
			} else if (bodyData.message?.type === 'info') {
				// Other info messages
				eventType = 'group';
			} else {
				eventType = 'message'; // Regular message
			}
		} else if (bodyData.type === 'ack') {
			eventType = 'ack';
		} else {
			eventType = bodyData.type; // Fallback
		}

		// Drop events that are not selected in the node's Events list
		if (eventType && !events.includes(eventType)) {
			return {};
		}

		// Note: there is no phone_id filter; events from every phone of the product pass through.

		// Build the output
		const returnData: IDataObject = {
			body: bodyData as IDataObject,
			headers: this.getHeaderData() as IDataObject,
			query: this.getQueryData() as IDataObject,
			eventType, // Which event type was received
		};

		// Add event-specific fields
		if (eventType === 'message' && bodyData.message) {
			returnData.messageType = bodyData.message.type;
			returnData.messageSubtype = bodyData.message.subtype;
			returnData.fromNumber = bodyData.user?.phone || bodyData.user?.id;
			returnData.fromName = bodyData.user?.name;
			returnData.receiver = bodyData.receiver;
			returnData.messageText = bodyData.message.text;
			returnData.messageId = bodyData.message.id;
			returnData.timestamp = bodyData.timestamp;
			returnData.fromMe = bodyData.message.fromMe;
			returnData.conversation = bodyData.conversation;
			returnData.conversationName = bodyData.conversation_name;
			returnData.participant = bodyData.message.participant; // Who sent the message in a group
		}

		if (bodyData.type === 'ack' && bodyData.ack) {
			returnData.messageId = bodyData.ack.id;
			returnData.ackStatus = bodyData.ack.status; // sent, delivered, read
			returnData.timestamp = bodyData.ack.timestamp;
		}

		// Real ack body: { type:'ack', product_id, phone_id, data:[{ ackCode, ackType, chatId, msgId, rxid, time }] }
		// (there is no bodyData.ack field). data can hold several acks; one item is produced per ack.
		if (bodyData.type === 'ack' && Array.isArray(bodyData.data) && bodyData.data.length) {
			const ackItems: INodeExecutionData[] = bodyData.data.map((ack) => ({
				json: {
					...returnData,
					messageId: ack.msgId,
					ackStatus: ack.ackType, // delivered, reached, seen, played, deleted
					ackCode: ack.ackCode, // 1-5
					conversation: ack.chatId,
					rxid: ack.rxid,
					timestamp: ack.time,
					ack: ack as IDataObject,
				},
			}));
			return {
				workflowData: [ackItems],
			};
		}

		if (eventType === 'group') {
			returnData.groupId = bodyData.conversation;
			returnData.groupName = bodyData.conversation_name;
			returnData.groupAction = bodyData.message?.subtype; // group/invite, group/leave, group/add, etc.
			returnData.participant = bodyData.message?.participant; // Who was added or removed
			returnData.messageId = bodyData.message?.id;
			returnData.timestamp = bodyData.timestamp;
		}

		if (eventType === 'call') {
			returnData.callId = bodyData.message?.id;
			returnData.callSubtype = bodyData.message?.subtype; // call/miss, call/incoming, call/outgoing
			returnData.callStatus = bodyData.message?.subtype?.split('/')[1]; // miss, incoming, outgoing
			returnData.fromNumber = bodyData.user?.phone;
			returnData.fromName = bodyData.user?.name;
			returnData.receiver = bodyData.receiver;
			returnData.messageId = bodyData.message?.id;
			returnData.timestamp = bodyData.timestamp;
		}

		if (eventType === 'story') {
			returnData.storyId = bodyData.message?.storyId;
			returnData.storyFrom = bodyData.user?.phone;
			returnData.storyFromName = bodyData.user?.name;
			returnData.storyType = bodyData.message?.type; // text, image, video
			returnData.storyText = bodyData.message?.text;
			returnData.messageId = bodyData.message?.id;
			returnData.timestamp = bodyData.timestamp;
			returnData.receiver = bodyData.receiver;
		}

		return {
			workflowData: [
				[
					{
						json: returnData,
					},
				],
			],
		};
	}
}

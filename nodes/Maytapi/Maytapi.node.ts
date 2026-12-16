import type { IDataObject, IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { makeApiRequest } from './GenericFunctions';

export class Maytapi implements INodeType {
	description: INodeTypeDescription = {
			displayName: 'Maytapi',
			name: 'maytapi',
			icon: { light: 'file:maytapi.svg', dark: 'file:maytapi.svg' },
			group: ['output'],
			version: 1,
			subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
			description: 'Integrate with Maytapi WhatsApp Unofficial API',
			defaults: {
				name: 'Maytapi',
			},
			usableAsTool: true,
			codex: {
				categories: ['Communication'],
				alias: ['WhatsApp'],
				resources: {
					primaryDocumentation: [{ url: 'https://maytapi.com/whatsapp-api-documentation' }],
					credentialDocumentation: [{ url: 'https://console.maytapi.com/settings/token' }],
				},
			},
			inputs: [NodeConnectionTypes.Main],
			outputs: [NodeConnectionTypes.Main],
			credentials: [
				{
					name: 'maytapiApi',
					required: true,
				},
			],
			properties: [
				{
					displayName: 'Resource',
					name: 'resource',
					type: 'options',
					noDataExpression: true,
					options: [
						{
							name: 'Account',
							value: 'account',
						},
						{
							name: 'Business Catalog',
							value: 'catalog',
						},
						{
							name: 'Call',
							value: 'call',
						},
						{
							name: 'Channel',
							value: 'channel',
						},
						{
							name: 'Chat',
							value: 'chat',
						},
						// 22 Eki 2026: doc Community / Channel Chat Operations
						{
							name: 'Community',
							value: 'community',
						},
						{
							name: 'Contact',
							value: 'contact',
						},
						{
							name: 'Group',
							value: 'group',
						},
						// 22 Eki 2026: dokumandaki Labels / Presences / Business Catalog gruplari
						{
							name: 'Label',
							value: 'label',
						},
						{
							name: 'Message',
							value: 'message',
						},
						{
							name: 'Presence',
							value: 'presence',
						},
						{
							name: 'Queue',
							value: 'queue',
						},
						{
							name: 'Session',
							value: 'session',
						},
						{
							name: 'Session Control',
							value: 'sessionControl',
						},
						{
							name: 'Story',
							value: 'story',
						},
					],
					default: 'message',
				},
				// Phone ID Selection
				{
					displayName: 'Phone ID Source',
					name: 'phoneIdSource',
					type: 'options',
					displayOptions: {
						hide: {
							resource: ['account'],
						},
					},
					options: [
						{
							name: 'From Credentials',
							value: 'credentials',
							description: 'Use Phone ID from credentials',
						},
						{
							name: 'Custom',
							value: 'custom',
							description: 'Enter custom Phone ID',
						},
					],
					default: 'credentials',
					description: 'Select how to provide Phone ID',
				},
				{
					displayName: 'Phone ID',
					name: 'customPhoneId',
					type: 'string',
					displayOptions: {
						show: {
							phoneIdSource: ['custom'],
						},
						hide: {
							resource: ['account'],
						},
					},
					default: '',
					placeholder: '12',
					description: 'Enter your WhatsApp instance Phone ID',
					required: true,
				},
				// MESSAGE OPERATIONS
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['message'],
						},
					},
					options: [
						{
							name: 'Get',
							value: 'getMessage',
							description: 'Get specific message by ID',
							action: 'Get specific message',
						},
						{
							name: 'Get Many',
							value: 'getMessages',
							description: 'Get messages from conversation',
							action: 'Get messages',
						},
						{
							name: 'Send',
							value: 'sendMessage',
							description: 'Send a message',
							action: 'Send a message',
						},
					],
					default: 'sendMessage',
				},
				// Message Parameters
				{
					displayName: 'Message ID',
					name: 'messageId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['getMessage'],
						},
					},
					default: '',
					placeholder: '3EB065B353B9493D00C9',
					description: 'Unique identifier of the message, obtained from sendMessage response or webhook',
				},
				{
					displayName: 'Conversation ID',
					name: 'conversationId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['getMessages'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
					description: 'Conversation ID to get messages from',
				},
				{
					displayName: 'Page',
					name: 'page',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['getMessages'],
						},
					},
					default: 0,
					description: 'Page number for pagination',
				},
				{
					displayName: 'Count',
					name: 'messageCount',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['getMessages'],
						},
					},
					default: 20,
					description: 'Number of most recent messages to retrieve',
				},
				{
					displayName: 'Author',
					name: 'messageAuthor',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['getMessages'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
					description: 'Get messages from specific person in conversation (optional)',
				},
				{
					displayName: 'From Me Only',
					name: 'fromMeOnly',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['getMessages'],
						},
					},
					default: false,
					description: 'Whether to get only your own messages from the conversation',
				},
				// CONTACT OPERATIONS
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['contact'],
						},
					},
					options: [
						{
							name: 'Add',
							value: 'addContact',
							description: 'Add a contact to the address book',
							action: 'Add contact',
						},
						{
							name: 'Block',
							value: 'blockContact',
							description: 'Block or unblock a contact',
							action: 'Block unblock contact',
						},
						{
							name: 'Check Phones',
							value: 'checkPhones',
							description: 'Check if phone numbers are on WhatsApp',
							action: 'Check phone numbers',
						},
						// 22 Eki 2026: dokumandaki eksik contact uclari
						{
							name: 'Delete Profile Image',
							value: 'deleteProfileImage',
							description: 'Delete account profile picture',
							action: 'Delete profile image',
						},
						{
							name: 'Edit',
							value: 'editContact',
							description: 'Edit a contact in the address book',
							action: 'Edit contact',
						},
						{
							name: 'Get',
							value: 'getContact',
							description: 'Get specific contact information',
							action: 'Get specific contact',
						},
						{
							name: 'Get Blocked Contacts',
							value: 'getBlockedContacts',
							description: 'List blocked contacts',
							action: 'Get blocked contacts',
						},
						{
							name: 'Get Many',
							value: 'getContacts',
							description: 'Get all contacts',
							action: 'Get all contacts',
						},
						{
							name: 'Get Profile About',
							value: 'getProfileAbout',
							description: 'Get account or contact about text',
							action: 'Get profile about',
						},
						{
							name: 'Get Profile Image',
							value: 'getProfileImage',
							description: 'Get profile picture of contact/group',
							action: 'Get profile image',
						},
						{
							name: 'Get Profile Name',
							value: 'getProfileName',
							description: 'Get account profile name',
							action: 'Get profile name',
						},
						{
							name: 'Get Profile Username',
							value: 'getProfileUsername',
							description: 'Get account username',
							action: 'Get profile username',
						},
						{
							name: 'LID to Phone',
							value: 'lidToPhone',
							description: 'Resolve a LID to a phone number',
							action: 'Resolve LID to phone',
						},
						{
							name: 'Phone to LID',
							value: 'phoneToLid',
							description: 'Resolve a phone number to a LID',
							action: 'Resolve phone to LID',
						},
						{
							name: 'Phone to Username',
							value: 'phoneToUsername',
							description: 'Resolve a phone number to a username',
							action: 'Resolve phone to username',
						},
						{
							name: 'Remove',
							value: 'removeContact',
							description: 'Remove a contact from the address book',
							action: 'Remove contact',
						},
						{
							name: 'Set Profile About',
							value: 'setProfileAbout',
							description: 'Set account about text',
							action: 'Set profile about',
						},
						{
							name: 'Set Profile Image',
							value: 'setProfileImage',
							description: 'Set account profile picture',
							action: 'Set profile image',
						},
						{
							name: 'Set Profile Name',
							value: 'setProfileName',
							description: 'Set account profile name',
							action: 'Set profile name',
						},
						{
							name: 'Set Profile Username',
							value: 'setProfileUsername',
							description: 'Set account username',
							action: 'Set profile username',
						},
						{
							name: 'Username to Phone',
							value: 'usernameToPhone',
							description: 'Resolve a username to a phone number',
							action: 'Resolve username to phone',
						},
					],
					default: 'getContacts',
				},
				// Contact Parameters
				{
					displayName: 'Conversation ID',
					name: 'conversationId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['getContact', 'blockContact'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
					description: 'Contact conversation ID (phone number with @c.us suffix)',
				},
				{
					displayName: 'Phone Numbers',
					name: 'phoneNumbers',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['checkPhones'],
						},
					},
					default: '',
					placeholder: '905301234567,905301234568',
					description: 'Comma-separated list of phone numbers to check (without @c.us suffix)',
				},
				{
					displayName: 'Action',
					name: 'blockAction',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['blockContact'],
						},
					},
					options: [
						{
							name: 'Block',
							value: 'block',
						},
						{
							name: 'Unblock',
							value: 'unblock',
						},
					],
					default: 'block',
				},
				{
					displayName: 'Phone Number',
					name: 'phoneNumber',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['getProfileImage'],
						},
					},
					default: '',
					placeholder: '905301234567',
					description: 'Phone number of contact whose profile image you want to get (optional)',
				},
				{
					displayName: 'Image URL',
					name: 'imageUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['setProfileImage'],
						},
					},
					default: '',
					placeholder: 'https://yourwebsite.com/picture.png',
					description: 'URL of the image to set as profile picture (suggest 512x512 square images)',
				},
				// 22 Eki 2026: dokumandaki eksik contact alanlari
				{
					displayName: 'Filter',
					name: 'contactType',
					type: 'options',
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['getContacts'],
						},
					},
					options: [
						{
							name: 'All',
							value: '',
							description: 'Full list (contacts, groups and chat list)',
						},
						{
							name: 'Groups Only',
							value: 'group',
							description: 'Only groups. Recommended for accounts with many contacts.',
						},
						{
							name: 'Contacts',
							value: 'contact',
							description: 'WhatsApp contacts followed by groups, chat list skipped',
						},
					],
					default: '',
					description: 'Optional filter for the contact list',
				},
				{
					displayName: 'Phone Number',
					name: 'contactNumber',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['addContact', 'editContact', 'removeContact', 'phoneToLid', 'phoneToUsername'],
						},
					},
					default: '',
					placeholder: '905301234567',
					description: 'Phone number without @c.us suffix',
				},
				{
					displayName: 'First Name',
					name: 'firstName',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['addContact', 'editContact'],
						},
					},
					default: '',
					placeholder: 'John',
				},
				{
					displayName: 'Last Name',
					name: 'lastName',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['addContact', 'editContact'],
						},
					},
					default: '',
					placeholder: 'Doe',
				},
				{
					displayName: 'LID',
					name: 'lid',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['lidToPhone'],
						},
					},
					default: '',
					placeholder: '123456789012345@lid',
					description: 'LID to resolve (with or without @lid suffix)',
				},
				{
					displayName: 'Username',
					name: 'username',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['usernameToPhone', 'setProfileUsername'],
						},
					},
					default: '',
					placeholder: 'mybusiness_01',
				},
				{
					displayName: 'Profile Name',
					name: 'profileName',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['setProfileName'],
						},
					},
					default: '',
					placeholder: 'New Name',
					description: 'New profile name (1-25 characters)',
				},
				{
					displayName: 'Force For Business',
					name: 'forceForBusiness',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['setProfileName'],
						},
					},
					default: false,
					description: 'Whether to force the change. Required to change the name on WhatsApp Business accounts (limited number of changes allowed).',
				},
				{
					displayName: 'Conversation ID',
					name: 'targetConversationId',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['getProfileAbout'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
					description: 'Leave empty for the connected account, or give a contact ID to read that contact',
				},
				{
					displayName: 'About Text',
					name: 'aboutText',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['setProfileAbout'],
						},
					},
					default: '',
					placeholder: 'Available',
					description: 'About text (1-50 characters)',
				},
				{
					displayName: 'Duration (Seconds)',
					name: 'aboutDuration',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['contact'],
							operation: ['setProfileAbout'],
						},
					},
					default: 86400,
					description: 'Lifetime of the about text in seconds (default 86400 = 1 day)',
				},
				// CHAT OPERATIONS
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['chat'],
						},
					},
					options: [
						{
							name: 'Archive',
							value: 'archiveChat',
							description: 'Archive or unarchive chat',
							action: 'Archive chat',
						},
						{
							name: 'Clear',
							value: 'clearChat',
							description: 'Clear chat history',
							action: 'Clear chat',
						},
						{
							name: 'Favorite',
							value: 'favoriteChat',
							description: 'Add or remove chat from favorites',
							action: 'Favorite chat',
						},
						{
							name: 'Get Conversation',
							value: 'getConversation',
							description: 'Get specific conversation by ID',
							action: 'Get conversation',
						},
						{
							name: 'Get Conversations',
							value: 'getConversations',
							description: 'Get list of conversations',
							action: 'Get conversations',
						},
						{
							name: 'Mute',
							value: 'muteChat',
							description: 'Mute or unmute chat',
							action: 'Mute chat',
						},
						{
							name: 'Pin',
							value: 'pinChat',
							description: 'Pin or unpin chat',
							action: 'Pin chat',
						},
						// 22 Eki 2026: dokumandaki eksik chat uclari
						{
							name: 'Set Disappearing Messages',
							value: 'disappearingChat',
							description: 'Set the disappearing messages timer of a chat',
							action: 'Set disappearing messages',
						},
					],
					default: 'getConversations',
				},
				// LABEL OPERATIONS (doc: Labels)
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['label'],
						},
					},
					options: [
						{
							name: 'Add Label to Chat',
							value: 'addLabel',
							description: 'Assign a label to a chat',
							action: 'Add label to chat',
						},
						{
							name: 'Create',
							value: 'createLabel',
							description: 'Create a new label',
							action: 'Create label',
						},
						{
							name: 'Delete',
							value: 'deleteLabels',
							description: 'Delete labels from WhatsApp',
							action: 'Delete labels',
						},
						{
							name: 'Edit',
							value: 'editLabel',
							description: 'Rename or recolor a label',
							action: 'Edit label',
						},
						{
							name: 'Get Label Colors',
							value: 'getLabelColors',
							description: 'List available label colors',
							action: 'Get label colors',
						},
						{
							name: 'Get Labeled Chats',
							value: 'getLabeledChats',
							description: 'List chats that have a label',
							action: 'Get labeled chats',
						},
						{
							name: 'Get Many',
							value: 'getLabels',
							description: 'List all labels',
							action: 'Get labels',
						},
						{
							name: 'Remove Label From Chat',
							value: 'removeLabel',
							description: 'Remove a label from a chat',
							action: 'Remove label from chat',
						},
					],
					default: 'getLabels',
				},
				{
					displayName: 'Conversation ID',
					name: 'conversationId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['label'],
							operation: ['addLabel', 'removeLabel'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us or 905301234567-1234567890@g.us',
					description: 'Conversation ID (user: phone@c.us, group: groupid@g.us)',
				},
				// PRESENCE OPERATIONS (doc: Presences)
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['presence'],
						},
					},
					options: [
						{
							name: 'Get',
							value: 'getPresence',
							description: 'Get presence status of a chat',
							action: 'Get presence',
						},
						{
							name: 'Send',
							value: 'sendPresence',
							description: 'Send typing or recording presence to a chat',
							action: 'Send presence',
						},
						{
							name: 'Subscribe',
							value: 'subscribePresence',
							description: 'Subscribe to presence updates of a chat',
							action: 'Subscribe presence',
						},
					],
					default: 'getPresence',
				},
				{
					displayName: 'Conversation ID',
					name: 'conversationId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['presence'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
					description: 'Conversation ID (user: phone@c.us, group: groupid@g.us)',
				},
				// BUSINESS CATALOG OPERATIONS (doc: Business Catalog)
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['catalog'],
						},
					},
					options: [
						{
							name: 'Add Collection',
							value: 'addCollection',
							description: 'Create a collection',
							action: 'Add collection',
						},
						{
							name: 'Add Collection Products',
							value: 'addCollectionProducts',
							description: 'Add products to a collection',
							action: 'Add collection products',
						},
						{
							name: 'Add Product',
							value: 'addProduct',
							description: 'Add a product to the catalog',
							action: 'Add product',
						},
						{
							name: 'Add Product Image',
							value: 'addProductImage',
							description: 'Add an image to a product',
							action: 'Add product image',
						},
						{
							name: 'Edit Collection',
							value: 'editCollection',
							description: 'Rename a collection',
							action: 'Edit collection',
						},
						{
							name: 'Edit Product',
							value: 'editProduct',
							description: 'Edit a catalog product',
							action: 'Edit product',
						},
						{
							name: 'Get Business Profile',
							value: 'getBusinessProfile',
							description: 'Get account or contact business profile',
							action: 'Get business profile',
						},
						{
							name: 'Get Collection',
							value: 'getCollection',
							description: 'Get products of a collection',
							action: 'Get collection',
						},
						{
							name: 'Get Collections',
							value: 'getCollections',
							description: 'List product collections',
							action: 'Get collections',
						},
						{
							name: 'Get Order',
							value: 'getOrder',
							description: 'Get order details',
							action: 'Get order',
						},
						{
							name: 'Get Orders',
							value: 'getOrders',
							description: 'List orders received while the instance is running',
							action: 'Get orders',
						},
						{
							name: 'Get Product',
							value: 'getProduct',
							description: 'Get a catalog product',
							action: 'Get product',
						},
						{
							name: 'Get Products',
							value: 'getProducts',
							description: 'List catalog products of the account or of a contact',
							action: 'Get products',
						},
						{
							name: 'Remove Collection',
							value: 'removeCollection',
							description: 'Delete a collection',
							action: 'Remove collection',
						},
						{
							name: 'Remove Collection Products',
							value: 'removeCollectionProducts',
							description: 'Remove products from a collection',
							action: 'Remove collection products',
						},
						{
							name: 'Remove Product',
							value: 'removeProduct',
							description: 'Remove a product from the catalog',
							action: 'Remove product',
						},
						{
							name: 'Remove Product Image',
							value: 'removeProductImage',
							description: 'Remove an image from a product',
							action: 'Remove product image',
						},
						{
							name: 'Set Business Profile',
							value: 'setBusinessProfile',
							description: 'Update business profile (business accounts only)',
							action: 'Set business profile',
						},
					],
					default: 'getProducts',
				},
				{
					displayName: 'Conversation ID',
					name: 'targetConversationId',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['getBusinessProfile', 'getProducts'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
					description: 'Leave empty for the connected account, or give a contact ID to read that contact',
				},
				{
					displayName: 'Description',
					name: 'businessDescription',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['setBusinessProfile'],
						},
					},
					default: '',
					description: 'Business description. Leave empty to keep unchanged.',
				},
				{
					displayName: 'Address',
					name: 'businessAddress',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['setBusinessProfile'],
						},
					},
					default: '',
					description: 'Business address. Leave empty to keep unchanged.',
				},
				{
					displayName: 'Email',
					name: 'businessEmail',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['setBusinessProfile'],
						},
					},
					default: '',
					placeholder: 'info@example.com',
					description: 'Business email. Leave empty to keep unchanged.',
				},
				{
					displayName: 'Websites',
					name: 'businessWebsite',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['setBusinessProfile'],
						},
					},
					default: '',
					placeholder: 'https://example.com, https://shop.example.com',
					description: 'Comma-separated list of at most 2 URLs. Leave empty to keep unchanged.',
				},
				{
					displayName: 'Business Hours (JSON)',
					name: 'businessHoursJson',
					type: 'json',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['setBusinessProfile'],
						},
					},
					default: '{}',
					placeholder: '{"timezone":"UTC","config":{"mon":{"mode":"specific_hours","hours":[[540,1080]]}}}',
					description: 'Business hours object with config and timezone. Leave empty to keep unchanged.',
				},
				{
					displayName: 'Product ID',
					name: 'productId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['getProduct', 'editProduct', 'removeProduct', 'addProductImage', 'removeProductImage'],
						},
					},
					default: '',
					placeholder: '8269823289766677',
				},
				{
					displayName: 'Name',
					name: 'productName',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addProduct', 'editProduct'],
						},
					},
					default: '',
					placeholder: 'Product1',
					description: 'Product name (required when adding)',
				},
				{
					displayName: 'Description',
					name: 'productDescription',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addProduct', 'editProduct'],
						},
					},
					default: '',
					placeholder: 'A test product.',
				},
				{
					displayName: 'Price',
					name: 'productPrice',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addProduct', 'editProduct'],
						},
					},
					default: '',
					placeholder: '20',
				},
				{
					displayName: 'Currency',
					name: 'productCurrency',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addProduct', 'editProduct'],
						},
					},
					default: '',
					placeholder: 'USD',
				},
				{
					displayName: 'Image URL',
					name: 'productImageUrl',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addProduct', 'editProduct', 'addProductImage'],
						},
					},
					default: '',
					placeholder: 'http://placehold.it/180',
				},
				{
					displayName: 'Product URL',
					name: 'productUrl',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addProduct', 'editProduct'],
						},
					},
					default: '',
					placeholder: 'http://example.com',
				},
				{
					displayName: 'Retailer ID',
					name: 'productRetailerId',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addProduct', 'editProduct'],
						},
					},
					default: '',
					placeholder: '156662',
				},
				{
					displayName: 'Hidden',
					name: 'productIsHidden',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addProduct', 'editProduct'],
						},
					},
					default: false,
					description: 'Whether the product is hidden in the catalog',
				},
				{
					displayName: 'Image Index',
					name: 'productImageIndex',
					type: 'number',
					required: true,
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['removeProductImage'],
						},
					},
					default: 0,
					description: 'Index of the image in the additionalImages array of the product',
				},
				{
					displayName: 'Collection ID',
					name: 'collectionId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['getCollection', 'editCollection', 'removeCollection', 'addCollectionProducts', 'removeCollectionProducts'],
						},
					},
					default: '',
					placeholder: '12312412',
				},
				{
					displayName: 'Collection Name',
					name: 'collectionName',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addCollection', 'editCollection'],
						},
					},
					default: '',
					placeholder: 'collection_name',
				},
				{
					displayName: 'Product IDs',
					name: 'productIds',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['addCollection', 'addCollectionProducts', 'removeCollectionProducts'],
						},
					},
					default: '',
					placeholder: '212121,132116',
					description: 'Comma-separated product IDs',
				},
				{
					displayName: 'Order ID',
					name: 'orderId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['getOrder'],
						},
					},
					default: '',
				},
				{
					displayName: 'Page',
					name: 'orderPage',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['getOrders'],
						},
					},
					default: 0,
					description: 'Page number for pagination (0 = first page)',
				},
				{
					displayName: 'Sort Descending',
					name: 'orderSort',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['getOrders'],
						},
					},
					default: false,
					description: 'Whether to sort orders by timestamp, newest first',
				},
				{
					displayName: 'Conversation ID',
					name: 'orderConversationId',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['catalog'],
							operation: ['getOrders'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
					description: 'Filter orders by conversation ID (optional)',
				},
				// COMMUNITY OPERATIONS (doc: Community Chat Operations)
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['community'],
						},
					},
					options: [
						{
							name: 'Add Participants',
							value: 'communityAdd',
							description: 'Add participants to a community',
							action: 'Add community participants',
						},
						{
							name: 'Add Sub-Groups',
							value: 'communityAddSubGroup',
							description: 'Add existing groups to a community',
							action: 'Add sub groups',
						},
						{
							name: 'Create',
							value: 'createCommunity',
							description: 'Create a new community',
							action: 'Create community',
						},
						{
							name: 'Deactivate',
							value: 'deactivateCommunity',
							description: 'Deactivate a community',
							action: 'Deactivate community',
						},
						{
							name: 'Demote Admin',
							value: 'communityDemote',
							description: 'Demote a community admin',
							action: 'Demote community admin',
						},
						{
							name: 'Get',
							value: 'getCommunity',
							description: 'Get community details',
							action: 'Get community',
						},
						{
							name: 'Get Many',
							value: 'getCommunities',
							description: 'List all communities',
							action: 'Get communities',
						},
						{
							name: 'Get Unjoined Sub-Groups',
							value: 'communityUnjoinedSubGroups',
							description: 'List community sub-groups the connected number has not joined',
							action: 'Get unjoined sub groups',
						},
						{
							name: 'Join Sub-Group',
							value: 'communityJoinSubGroup',
							description: 'Join a sub-group of a community',
							action: 'Join sub group',
						},
						{
							name: 'Promote Admin',
							value: 'communityPromote',
							description: 'Promote a participant to community admin',
							action: 'Promote community admin',
						},
						{
							name: 'Remove Participant',
							value: 'communityRemove',
							description: 'Remove a participant from a community',
							action: 'Remove community participant',
						},
						{
							name: 'Remove Sub-Groups',
							value: 'communityRemoveSubGroup',
							description: 'Remove groups from a community',
							action: 'Remove sub groups',
						},
						{
							name: 'Revoke Invite',
							value: 'communityRevokeInvite',
							description: 'Revoke and regenerate the community invite link',
							action: 'Revoke community invite',
						},
					],
					default: 'getCommunities',
				},
				{
					displayName: 'Community ID',
					name: 'communityId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['community'],
							operation: [
								'getCommunity',
								'communityAdd',
								'communityRemove',
								'communityPromote',
								'communityDemote',
								'communityAddSubGroup',
								'communityRemoveSubGroup',
								'communityRevokeInvite',
								'communityUnjoinedSubGroups',
								'communityJoinSubGroup',
								'deactivateCommunity',
							],
						},
					},
					default: '',
					placeholder: '120363428957621835@g.us',
					description: 'Community conversation ID (see Get Communities)',
				},
				{
					displayName: 'Name',
					name: 'communityName',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['createCommunity'],
						},
					},
					default: '',
					placeholder: 'Community Title',
				},
				{
					displayName: 'Description',
					name: 'communityDescription',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['createCommunity'],
						},
					},
					default: '',
					placeholder: 'Community description',
				},
				{
					displayName: 'Sub-Group IDs',
					name: 'subGroupIds',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['createCommunity', 'communityAddSubGroup', 'communityRemoveSubGroup'],
						},
					},
					default: '',
					placeholder: '905301234567-1574073754@g.us,905301234567-1574072436@g.us',
					description: 'Comma-separated group IDs',
				},
				{
					displayName: 'Sub-Group ID',
					name: 'subGroupId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['communityJoinSubGroup'],
						},
					},
					default: '',
					placeholder: '120363349826218857@g.us',
					description: 'One of the IDs returned by Get Unjoined Sub-Groups',
				},
				{
					displayName: 'Phone Numbers',
					name: 'communityNumbers',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['communityAdd'],
						},
					},
					default: '',
					placeholder: '905301234567,905301234568',
					description: 'Comma-separated phone numbers to add',
				},
				{
					displayName: 'Send Invite',
					name: 'communitySendInvite',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['communityAdd'],
						},
					},
					default: false,
					description: 'Whether to send an invite message to numbers that could not be added directly',
				},
				{
					displayName: 'Invite Message',
					name: 'communityMessage',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['communityAdd'],
						},
					},
					default: '',
					placeholder: 'Hey everyone! Thanks for joining the community.',
				},
				{
					displayName: 'Force',
					name: 'communityForce',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['communityAdd'],
						},
					},
					default: false,
					description: 'Whether to force adding the numbers',
				},
				{
					displayName: 'Phone Number',
					name: 'communityNumber',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['communityRemove', 'communityPromote', 'communityDemote'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
				},
				{
					displayName: 'Full',
					name: 'communityFull',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['getCommunities'],
						},
					},
					default: false,
					description: 'Whether to load detailed information including sub-groups',
				},
				{
					displayName: 'Sort',
					name: 'communitySort',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['getCommunities'],
						},
					},
					default: false,
					description: 'Whether to sort communities by ID (suggested with paging)',
				},
				{
					displayName: 'Page',
					name: 'communityPage',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['community'],
							operation: ['getCommunities'],
						},
					},
					default: 0,
					description: 'Page number (0 = first page)',
				},
				// CHANNEL OPERATIONS (doc: Channel Chat Operations)
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['channel'],
						},
					},
					options: [
						{
							name: 'Accept Admin Invite',
							value: 'channelAcceptAdminInvite',
							description: 'Accept a channel admin invitation',
							action: 'Accept channel admin invite',
						},
						{
							name: 'Create',
							value: 'createChannel',
							description: 'Create a channel',
							action: 'Create channel',
						},
						{
							name: 'Delete',
							value: 'deleteChannel',
							description: 'Delete a channel',
							action: 'Delete channel',
						},
						{
							name: 'Demote Admin',
							value: 'channelDemote',
							description: 'Demote a channel admin',
							action: 'Demote channel admin',
						},
						{
							name: 'Get',
							value: 'getChannel',
							description: 'Get channel info',
							action: 'Get channel',
						},
						{
							name: 'Get Channel Messages',
							value: 'channelGetMessages',
							description: 'Get messages of a channel',
							action: 'Get channel messages',
						},
						{
							name: 'Get Info by Invite Code',
							value: 'channelGetInfoByInviteCode',
							description: 'Get channel information using an invite code',
							action: 'Get channel info by invite code',
						},
						{
							name: 'Get Invite Code',
							value: 'channelInviteCode',
							description: 'Generate the channel invite code',
							action: 'Get channel invite code',
						},
						{
							name: 'Get Many',
							value: 'getChannels',
							description: 'List all channels',
							action: 'Get channels',
						},
						{
							name: 'Get Statistics',
							value: 'channelStatistics',
							description: 'Get channel statistics',
							action: 'Get channel statistics',
						},
						{
							name: 'Revoke Admin Invite',
							value: 'channelRevokeAdminInvite',
							description: 'Revoke an admin request for a number',
							action: 'Revoke channel admin invite',
						},
						{
							name: 'Search by Country',
							value: 'channelSearchByCountry',
							description: 'Search channels by country code',
							action: 'Search channels by country',
						},
						{
							name: 'Search by Text',
							value: 'channelSearch',
							description: 'Search channels by text',
							action: 'Search channels by text',
						},
						{
							name: 'Set Channel Config',
							value: 'channelConfig',
							description: 'Change channel name, description or image',
							action: 'Set channel config',
						},
						{
							name: 'Subscribe',
							value: 'channelSubscribe',
							description: 'Subscribe to a channel',
							action: 'Subscribe to channel',
						},
						{
							name: 'Subscribe by Invite Code',
							value: 'channelSubscribeByInviteCode',
							description: 'Subscribe to a channel using an invite code',
							action: 'Subscribe by invite code',
						},
						{
							name: 'Unsubscribe',
							value: 'channelUnsubscribe',
							description: 'Unsubscribe from a channel',
							action: 'Unsubscribe from channel',
						},
						{
							name: 'Unsubscribe by Invite Code',
							value: 'channelUnsubscribeByInviteCode',
							description: 'Unsubscribe from a channel using an invite code',
							action: 'Unsubscribe by invite code',
						},
					],
					default: 'getChannels',
				},
				{
					displayName: 'Channel ID',
					name: 'channelConversationId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: [
								'getChannel',
								'deleteChannel',
								'channelConfig',
								'channelInviteCode',
								'channelGetMessages',
								'channelSubscribe',
								'channelUnsubscribe',
								'channelStatistics',
								'channelDemote',
								'channelAcceptAdminInvite',
								'channelRevokeAdminInvite',
							],
						},
					},
					default: '',
					placeholder: '120363204759413821@newsletter',
					description: 'Channel conversation ID (see Get Channels)',
				},
				{
					displayName: 'Name',
					name: 'channelName',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['createChannel', 'channelConfig'],
						},
					},
					default: '',
					placeholder: 'Channel Title',
					description: 'Channel name (required when creating)',
				},
				{
					displayName: 'Description',
					name: 'channelDescription',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['createChannel', 'channelConfig'],
						},
					},
					default: '',
					placeholder: 'Channel Description',
				},
				{
					displayName: 'Image URL',
					name: 'channelImage',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['createChannel', 'channelConfig'],
						},
					},
					default: '',
					placeholder: 'https://yourwebsite.com/picture.png',
				},
				{
					displayName: 'Generate Invite Link',
					name: 'channelInvite',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['getChannels', 'getChannel'],
						},
					},
					default: false,
					description: 'Whether to also return the invite link',
				},
				{
					displayName: 'Country Code',
					name: 'channelCountryCode',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['channelSearchByCountry'],
						},
					},
					default: '',
					placeholder: 'TR',
				},
				{
					displayName: 'Search Text',
					name: 'channelSearchText',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['channelSearch'],
						},
					},
					default: '',
					placeholder: 'fashion',
				},
				{
					displayName: 'Page',
					name: 'channelPage',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['channelSearchByCountry', 'channelSearch', 'channelGetMessages'],
						},
					},
					default: 0,
					description: 'Page number (0 = first page)',
				},
				{
					displayName: 'Count',
					name: 'channelCount',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['channelGetMessages'],
						},
					},
					default: 0,
					description: 'Number of most recent messages to retrieve (0 = default)',
				},
				{
					displayName: 'Invite Code',
					name: 'channelInviteCodeValue',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['channelSubscribeByInviteCode', 'channelUnsubscribeByInviteCode', 'channelGetInfoByInviteCode'],
						},
					},
					default: '',
					placeholder: 'b8x9291cC9uyDQxdduDpbf',
				},
				{
					displayName: 'Phone Number',
					name: 'channelNumber',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['channel'],
							operation: ['channelDemote', 'channelRevokeAdminInvite'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
				},
				// STORY OPERATIONS (doc: Story Operations (Beta))
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['story'],
						},
					},
					options: [
						{
							name: 'Create',
							value: 'createStory',
							description: 'Share a text, media or audio story (Beta)',
							action: 'Create story',
						},
						{
							name: 'Get Contacts Stories',
							value: 'getContactsStories',
							description: 'List stories of all contacts, or of one contact',
							action: 'Get contacts stories',
						},
						{
							name: 'Get My Stories',
							value: 'getStories',
							description: 'List stories shared by the connected number',
							action: 'Get my stories',
						},
						{
							name: 'Get Story Privacy',
							value: 'getStoryPrivacy',
							description: 'Get who can see the stories of the connected number',
							action: 'Get story privacy',
						},
						{
							name: 'Set Story Privacy',
							value: 'setStoryPrivacy',
							description: 'Set who can see the stories of the connected number',
							action: 'Set story privacy',
						},
					],
					default: 'getStories',
				},
				{
					displayName: 'Story Type',
					name: 'storyType',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['createStory'],
						},
					},
					options: [
						{ name: 'Text', value: 'text' },
						{ name: 'Media (Image/Video)', value: 'media' },
						{ name: 'Audio', value: 'audio' },
					],
					default: 'text',
				},
				{
					displayName: 'Text',
					name: 'storyText',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['createStory'],
						},
					},
					default: '',
					placeholder: 'Story text or media caption',
					description: 'Story text (required for text stories) or caption for media stories',
				},
				{
					displayName: 'Media URL',
					name: 'storyMedia',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['createStory'],
							storyType: ['media', 'audio'],
						},
					},
					default: '',
					placeholder: 'http://placehold.it/1920',
					description: 'Image/video URL for media stories, audio file URL for audio stories',
				},
				{
					displayName: 'Background Color',
					name: 'storyBackgroundColor',
					type: 'color',
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['createStory'],
							storyType: ['text', 'audio'],
						},
					},
					default: '',
					placeholder: '#1E90FF',
					description: 'Hex background color (optional)',
				},
				{
					displayName: 'Only These Contacts',
					name: 'storyContacts',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['createStory'],
						},
					},
					default: '',
					placeholder: '905301234567,905301234568',
					description: 'Comma-separated numbers; when given, only they see the story (optional)',
				},
				{
					displayName: 'Exclude Contacts',
					name: 'storyExcludeContacts',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['createStory'],
						},
					},
					default: '',
					placeholder: '905301234567',
					description: 'Comma-separated numbers that must not see the story (optional)',
				},
				{
					displayName: 'Conversation ID',
					name: 'storyConversationId',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['getContactsStories'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
					description: 'Leave empty for all contacts, or give a contact ID for that contact only',
				},
				{
					displayName: 'Page',
					name: 'storyPage',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['getStories', 'getContactsStories'],
						},
					},
					default: 0,
					description: 'Page number (0 = first page)',
				},
				{
					displayName: 'Full',
					name: 'storyFull',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['getStories', 'getContactsStories'],
						},
					},
					default: false,
					description: 'Whether to return all stories without pagination',
				},
				{
					displayName: 'Setting',
					name: 'storyPrivacySetting',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['setStoryPrivacy'],
						},
					},
					options: [
						{ name: 'All Contacts', value: 'contacts' },
						{ name: 'Only These Contacts (Allow List)', value: 'allowList' },
						{ name: 'All Contacts Except (Deny List)', value: 'denyList' },
					],
					default: 'contacts',
				},
				{
					displayName: 'Contacts',
					name: 'storyPrivacyContacts',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['story'],
							operation: ['setStoryPrivacy'],
							storyPrivacySetting: ['allowList', 'denyList'],
						},
					},
					default: '',
					placeholder: '905301234567,905301234568',
					description: 'Comma-separated numbers for the allow or deny list',
				},
				// Chat Parameters
				{
					displayName: 'Conversation ID',
					name: 'conversationId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: [
								'getConversation',
								'favoriteChat',
								'pinChat',
								'archiveChat',
								'muteChat',
								'clearChat',
								'disappearingChat',
							],
						},
					},
					default: '',
					placeholder: '905301234567@c.us or 905301234567-1234567890@g.us',
					description: 'Conversation ID (user: phone@c.us, group: groupid@g.us)',
				},
				// 22 Eki 2026: dokumandaki eksik chat alanlari
				{
					displayName: 'Days',
					name: 'days',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['getConversations'],
						},
					},
					default: 0,
					description: 'Only conversations whose last message is within the last N days (e.g. 1 or 14). 0 = all conversations.',
				},
				{
					displayName: 'From Cache',
					name: 'fromCache',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['getConversation'],
						},
					},
					default: false,
					description: 'Whether to return messages prepared by a previous request from a short-lived cache instead of processing again',
				},
				{
					displayName: 'Fresh',
					name: 'fresh',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['getConversation'],
						},
					},
					default: false,
					description: 'Whether to ignore the cache, return freshly processed messages and refresh the cached copies',
				},
				{
					displayName: 'Timer',
					name: 'ephemeral',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['disappearingChat'],
						},
					},
					options: [
						{ name: 'Off', value: 0 },
						{ name: '24 Hours', value: 86400 },
						{ name: '7 Days', value: 604800 },
						{ name: '90 Days', value: 7776000 },
					],
					default: 604800,
					description: 'Disappearing messages timer (admin rights are required in groups)',
				},
				{
					displayName: 'Presence',
					name: 'presenceType',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['presence'],
							operation: ['sendPresence'],
						},
					},
					options: [
						{ name: 'Typing', value: 'typing' },
						{ name: 'Recording', value: 'recording' },
					],
					default: 'typing',
				},
				{
					displayName: 'Duration (Seconds)',
					name: 'presenceDuration',
					type: 'number',
					required: true,
					displayOptions: {
						show: {
							resource: ['presence'],
							operation: ['sendPresence'],
						},
					},
					default: 10,
					description: 'How long the presence is shown (1-30 seconds)',
				},
				{
					displayName: 'Label ID',
					name: 'labelId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['label'],
							operation: ['getLabeledChats', 'editLabel', 'addLabel', 'removeLabel'],
						},
					},
					default: '',
					placeholder: '1',
					description: 'Label ID (can be obtained with Get Labels)',
				},
				{
					displayName: 'Label IDs',
					name: 'labelIds',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['label'],
							operation: ['deleteLabels'],
						},
					},
					default: '',
					placeholder: '1,2,3',
					description: 'Comma-separated label IDs to delete',
				},
				{
					displayName: 'Label Name',
					name: 'labelName',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['label'],
							operation: ['createLabel', 'editLabel'],
						},
					},
					default: '',
					placeholder: 'New Customers',
				},
				{
					displayName: 'Color',
					name: 'labelColor',
					type: 'color',
					displayOptions: {
						show: {
							resource: ['label'],
							operation: ['createLabel', 'editLabel'],
						},
					},
					default: '',
					placeholder: '#54C265',
					description: 'Hex color code from the available label colors (see Get Label Colors)',
				},
				{
					displayName: 'Page',
					name: 'page',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['getConversations', 'getConversation'],
						},
					},
					default: 0,
					description: 'Page number for pagination (0-based)',
				},
				{
					displayName: 'Count',
					name: 'count',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['getConversation'],
						},
					},
					default: 20,
					description: 'Number of most recent messages to retrieve from the conversation',
				},
				{
					displayName: 'Author',
					name: 'author',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['getConversation'],
						},
					},
					default: '',
					placeholder: '905301234567@c.us',
					description: 'Get conversations of specific person in conversation',
				},
				{
					displayName: 'From Me Only',
					name: 'fromMe',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['getConversation'],
						},
					},
					default: false,
					description: 'Whether to receive only your own messages in the conversation',
				},
				{
					displayName: 'Action',
					name: 'actionType',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['favoriteChat', 'archiveChat'],
						},
					},
					options: [
						{
							name: 'Add',
							value: 'add',
							description: 'Add to favorites or archive',
						},
						{
							name: 'Remove',
							value: 'remove',
							description: 'Remove from favorites or unarchive',
						},
					],
					default: 'add',
					description: 'Whether to add or remove',
				},
				{
					displayName: 'Action',
					name: 'actionType',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['pinChat'],
						},
					},
					options: [
						{
							name: 'Pin',
							value: 'pin',
							description: 'Pin conversation to top',
						},
						{
							name: 'Unpin',
							value: 'unpin',
							description: 'Remove from pinned conversations',
						},
					],
					default: 'pin',
					description: 'Whether to pin or unpin the conversation',
				},
				{
					displayName: 'Action',
					name: 'actionType',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['muteChat'],
						},
					},
					options: [
						{
							name: 'Mute',
							value: 'mute',
							description: 'Mute the conversation',
						},
						{
							name: 'Unmute',
							value: 'unmute',
							description: 'Unmute the conversation',
						},
					],
					default: 'mute',
					description: 'Whether to mute or unmute the conversation',
				},
				{
					displayName: 'Duration',
					name: 'duration',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['chat'],
							operation: ['muteChat'],
							actionType: ['mute'],
						},
					},
					options: [
						{
							name: '8 Hours',
							value: 28800,
							description: 'Mute for 8 hours',
						},
						{
							name: '1 Week',
							value: 604800,
							description: 'Mute for 1 week',
						},
						{
							name: 'Forever',
							value: 0,
							description: 'Mute forever',
						},
					],
					default: 604800,
					description: 'Duration for muting the conversation',
				},

				// New Message Type Parameters
				{
					displayName: 'Group ID',
					name: 'groupId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['groupInvite'],
						},
					},
					default: '',
					placeholder: '905301234567-1574073754@g.us',
					description: 'Group ID to invite user to',
				},
				{
					displayName: 'Pin Action',
					name: 'pinAction',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['pinMessage'],
						},
					},
					options: [
						{
							name: 'Pin',
							value: 1,
							description: 'Pin the message',
						},
						{
							name: 'Unpin',
							value: 2,
							description: 'Unpin the message',
						},
					],
					default: 1,
					description: 'Whether to pin or unpin the message',
				},
				{
					displayName: 'Pin Duration',
					name: 'pinDuration',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['pinMessage'],
							pinAction: [1],
						},
					},
					options: [
						{
							name: '24 Hours',
							value: '24_hours',
							description: 'Pin for 24 hours',
						},
						{
							name: '7 Days',
							value: '7_days',
							description: 'Pin for 7 days',
						},
						{
							name: '30 Days',
							value: '30_days',
							description: 'Pin for 30 days',
						},
					],
					default: '24_hours',
					description: 'Duration for pinning the message',
				},
				{
					displayName: 'Reply To Message ID',
					name: 'replyTo',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['pinMessage', 'star', 'reaction'],
						},
					},
					default: '',
					placeholder: 'false_905301234567-1586347989@g.us_3EB0A81ECEA6D47F2F13',
					description: 'Message ID to reply to, pin, star, or react to',
				},
				{
					displayName: 'Star Action',
					name: 'starAction',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['star'],
						},
					},
					options: [
						{
							name: 'Star',
							value: 1,
							description: 'Star the message',
						},
						{
							name: 'Unstar',
							value: 2,
							description: 'Unstar the message',
						},
					],
					default: 1,
					description: 'Whether to star or unstar the message',
				},
				{
					displayName: 'Message ID to Unreact',
					name: 'unreactMessageId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['unreact'],
						},
					},
					default: '',
					placeholder: 'false_905301234567-1586347989@g.us_3EB0A81ECEA6D47F2F13',
					description: 'Message ID to remove reaction from',
				},
				{
					displayName: 'Event Description',
					name: 'eventDescription',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['createEvent'],
						},
					},
					default: '',
					placeholder: 'Event description',
					description: 'Description of the event',
				},
				{
					displayName: 'Event Start Time',
					name: 'eventStartTime',
					type: 'number',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['createEvent'],
						},
					},
					default: 0,
					placeholder: '1728910206',
					description: 'Event start time as Unix timestamp',
				},
				{
					displayName: 'Event End Time',
					name: 'eventEndTime',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['createEvent'],
						},
					},
					default: '',
					placeholder: '1728985800',
					description: 'Event end time as Unix timestamp (optional)',
				},
				{
					displayName: 'Event Location',
					name: 'eventLocation',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['createEvent'],
						},
					},
					default: '',
					placeholder: 'Event location',
					description: 'Location of the event (optional)',
				},
				{
					displayName: 'Story ID',
					name: 'storyId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['story_text', 'story_media'],
						},
					},
					default: '',
					placeholder: 'false@broadcast_3EB00968GFDE6C3F4593410_9053012345678@c.us',
					description: 'Story ID to reply to',
				},
				{
					displayName: 'Story Text',
					name: 'storyText',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['story_media'],
						},
					},
					default: '',
					placeholder: 'Caption for story media reply',
					description: 'Text caption for story media reply (optional)',
				},
				{
					displayName: 'Reply To Message ID',
					name: 'replyToText',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['text', 'media', 'poll'],
						},
					},
					default: '',
					placeholder: 'false_905301234567-1586347989@g.us_3EB0A81ECEA6D47F2F13',
					description: 'Message ID to reply to (optional - for reply messages)',
				},
				{
					displayName: 'Reply To Message ID',
					name: 'replyMessageId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['reply'],
						},
					},
					default: '',
					placeholder: 'false_905301234567-1586347989@g.us_3EB0A81ECEA6D47F2F13',
					description: 'Message ID to reply to (required for reply message type)',
				},

				// GROUP OPERATIONS
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['group'],
						},
					},
					options: [
						{
							name: 'Accept Invite',
							value: 'acceptInvite',
							description: 'Accept group invite using invite code',
							action: 'Accept invite',
						},
						{
							name: 'Accept Invite V4',
							value: 'acceptInviteV4',
							description: 'Accept group invite using invite code (V4 API)',
							action: 'Accept invite V4',
						},
						{
							name: 'Add Participants',
							value: 'addParticipants',
							description: 'Add participants to group',
							action: 'Add participants',
						},
						{
							name: 'Approve Join Requests',
							value: 'approveJoinRequests',
							description: 'Approve pending join requests for group',
							action: 'Approve join requests',
						},
						{
							name: 'Create',
							value: 'createGroup',
							description: 'Create a new WhatsApp group',
							action: 'Create group',
						},
						{
							name: 'Delete Profile Image',
							value: 'deleteProfileImage',
							description: 'Delete group profile image',
							action: 'Delete profile image',
						},
						{
							name: 'Demote Admin',
							value: 'demoteAdmin',
							description: 'Demote group admin',
							action: 'Demote admin',
						},
						{
							name: 'Get',
							value: 'getGroup',
							description: 'Get specific group information',
							action: 'Get specific group',
						},
						{
							name: 'Get Approval Request List',
							value: 'getApprovalRequestList',
							description: 'Get list of pending approval requests for group',
							action: 'Get approval requests',
						},
						{
							name: 'Get Group Info by Invite Code',
							value: 'getGroupInfoByInviteCode',
							description: 'Get group information using invite code',
							action: 'Get group info by invite code',
						},
						{
							name: 'Get Many',
							value: 'getGroups',
							description: 'Get all groups',
							action: 'Get groups',
						},
						{
							name: 'Leave',
							value: 'leaveGroup',
							description: 'Leave a group',
							action: 'Leave group',
						},
						{
							name: 'Promote Admin',
							value: 'promoteAdmin',
							description: 'Promote group member to admin',
							action: 'Promote admin',
						},
						{
							name: 'Reject Join Requests',
							value: 'rejectJoinRequests',
							description: 'Reject pending join requests for group',
							action: 'Reject join requests',
						},
						{
							name: 'Remove Participant',
							value: 'removeParticipant',
							description: 'Remove participant from group',
							action: 'Remove participant',
						},
						{
							name: 'Revoke Invite',
							value: 'revokeInvite',
							description: 'Revoke and regenerate group invite link',
							action: 'Revoke invite',
						},
						{
							name: 'Set Group Config',
							value: 'setGroupConfig',
							description: 'Change group configuration settings (edit permissions, send permissions, disappearing messages, etc.)',
							action: 'Set group config',
						},
						{
							name: 'Set Group Image',
							value: 'setGroupImage',
							description: 'Set group profile picture',
							action: 'Set group image',
						},
					],
					default: 'getGroups',
				},
				// Group Parameters
				{
					displayName: 'Group Name',
					name: 'groupName',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['createGroup'],
						},
					},
					default: '',
					placeholder: 'My WhatsApp Group',
					description: 'Name of the group to create',
				},
				{
					displayName: 'Phone Numbers',
					name: 'phoneNumbers',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['createGroup', 'addParticipants'],
						},
					},
					default: '',
					placeholder: '905301234567,905301234568',
					description: 'Comma-separated list of phone numbers to add to group (without @c.us suffix)',
				},
				{
					displayName: 'Group ID',
					name: 'groupId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: [
								'getGroup',
								'setGroupImage',
								'addParticipants',
								'removeParticipant',
								'promoteAdmin',
								'demoteAdmin',
								'leaveGroup',
								'revokeInvite',
								'deleteProfileImage',
								'setGroupConfig',
								'getApprovalRequestList',
								'approveJoinRequests',
								'rejectJoinRequests',
							],
						},
					},
					default: '',
					placeholder: '905301234567-1574073754@g.us',
					description: 'Group ID (conversation ID with @g.us suffix)',
				},
				{
					displayName: 'Participant Number',
					name: 'participantNumber',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['removeParticipant', 'promoteAdmin', 'demoteAdmin'],
						},
					},
					default: '',
					placeholder: '905301234567',
					description: 'Phone number of participant (without @c.us suffix)',
				},
				{
					displayName: 'Group Image URL',
					name: 'imageUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['setGroupImage'],
						},
					},
					default: '',
					placeholder: 'https://yourwebsite.com/group-picture.png',
					description: 'URL of the image to set as group picture (suggest 512x512 square images)',
				},
				{
					displayName: 'Send Invite',
					name: 'sendInvite',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['createGroup', 'addParticipants'],
						},
					},
					default: true,
					description: 'Whether to send invitation messages to group members',
				},
				{
					displayName: 'Invitation Message',
					name: 'inviteMessage',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['createGroup', 'addParticipants'],
						},
					},
					default: '',
					placeholder: 'Welcome to our group!',
					description: 'Custom message to include in group invitations (when sendInvite is true)',
				},
				{
					displayName: 'Group Image URL (Optional)',
					name: 'groupImageUrl',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['createGroup'],
						},
					},
					default: '',
					placeholder: 'https://yourwebsite.com/group-picture.png',
					description: 'Optional URL of the group profile picture',
				},
				{
					displayName: 'Load Full Details',
					name: 'fullDetails',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['getGroups'],
						},
					},
					default: false,
					description: 'Whether to load participants for groups (Max response limit: 100)',
				},
				{
					displayName: 'Sort Groups',
					name: 'sortGroups',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['getGroups'],
						},
					},
					default: false,
					description: 'Whether to sort groups by ID',
				},
				{
					displayName: 'Include Invite Links',
					name: 'includeInvite',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['getGroups'],
						},
					},
					default: false,
					description: 'Whether to include invite links for groups (Max response limit: 50)',
				},
				{
					displayName: 'Page Number',
					name: 'pageNumber',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['getGroups'],
						},
					},
					default: 1,
					description: 'Page number for pagination (suggest to use with Sort Groups option)',
				},
				{
					displayName: 'Generate Invite Link',
					name: 'generateInvite',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['getGroup'],
						},
					},
					default: false,
					description: 'Whether to generate an invite link for the specific group',
				},
				{
					displayName: 'Invite Code',
					name: 'inviteCode',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['acceptInvite', 'acceptInviteV4'],
						},
					},
					default: '',
					placeholder: 'Enter invite code from group invite link',
					description: 'The invite code extracted from group invite link',
				},
				{
					displayName: 'Invite Group ID',
					name: 'inviteGrp',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['acceptInviteV4'],
						},
					},
					default: '',
					placeholder: '905301234567-1574073754@g.us',
					description: 'Group identifier for the invitation (received from webhook)',
				},
				{
					displayName: 'Invite Code Expiration',
					name: 'inviteCodeExp',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['acceptInviteV4'],
						},
					},
					default: '',
					placeholder: '1728910206',
					description: 'Expiration timestamp for the invite code (received from webhook)',
				},
				{
					displayName: 'From',
					name: 'inviteFrom',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['acceptInviteV4'],
						},
					},
					default: '',
					placeholder: '905301234567',
					description: 'Identifier of the user who sent the invitation (received from webhook)',
				},
				// Group Config Parameters
				{
					displayName: 'Edit Permission',
					name: 'editPermission',
					type: 'options',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['setGroupConfig'],
						},
					},
					options: [
						{
							name: 'Admins Only',
							value: 'admins',
						},
						{
							name: 'All Members',
							value: 'all',
						},
						{
							name: 'No Change',
							value: '',
						},
					],
					default: '',
					description: 'Who can edit group info (optional)',
				},
				{
					displayName: 'Send Permission',
					name: 'sendPermission',
					type: 'options',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['setGroupConfig'],
						},
					},
					options: [
						{
							name: 'Admins Only',
							value: 'admins',
						},
						{
							name: 'All Members',
							value: 'all',
						},
						{
							name: 'No Change',
							value: '',
						},
					],
					default: '',
					description: 'Who can send messages (optional)',
				},
				{
					displayName: 'Disappearing Messages',
					name: 'disappearingMessages',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['setGroupConfig'],
						},
					},
					default: false,
					description: 'Whether disappearing messages are enabled (optional)',
				},
				{
					displayName: 'Members Can Add Members',
					name: 'membersCanAddMembers',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['setGroupConfig'],
						},
					},
					default: true,
					description: 'Whether members can add other members (optional)',
				},
				{
					displayName: 'Approve New Members',
					name: 'approveNewMembers',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['setGroupConfig'],
						},
					},
					default: true,
					description: 'Whether admin approval is required for new members (optional)',
				},
				{
					displayName: 'Group Name',
					name: 'groupConfigName',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['setGroupConfig'],
						},
					},
					default: '',
					placeholder: 'New group name',
					description: 'New name for the group (optional)',
				},
				{
					displayName: 'Group Description',
					name: 'groupConfigDescription',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['setGroupConfig'],
						},
					},
					default: '',
					placeholder: 'New group description',
					description: 'New description for the group (optional)',
				},
				// Approval Request Parameters
				{
					displayName: 'Phone Numbers to Approve/Reject',
					name: 'approvalPhoneNumbers',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['approveJoinRequests', 'rejectJoinRequests'],
						},
					},
					default: '',
					placeholder: '905301234567,905301234568',
					description: 'Comma-separated list of phone numbers to approve/reject (without @c.us suffix). Get these numbers from approval request list.',
				},
				// Invite Code Parameter for getGroupInfoByInviteCode
				{
					displayName: 'Invite Code (for Group Info)',
					name: 'groupInfoInviteCode',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['group'],
							operation: ['getGroupInfoByInviteCode'],
						},
					},
					default: '',
					placeholder: 'b8x9291cC9uyDQxdduDpbf',
					description: 'Invite code to get group information (received from webhook)',
				},
				// QUEUE OPERATIONS
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['queue'],
						},
					},
					options: [
						{
							name: 'Clear',
							value: 'clearQueue',
							description: 'Clear message queue for specific phone',
							action: 'Clear queue',
						},
						{
							name: 'Get',
							value: 'getQueue',
							description: 'Get message queue for specific phone',
							action: 'Get queue',
						},
						{
							name: 'List All Queues',
							value: 'listQueues',
							description: 'List all phone queues for the product',
							action: 'List all queues',
						},
					],
					default: 'getQueue',
				},
				// CALL OPERATIONS
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['call'],
						},
					},
					options: [
						{
							name: 'Create Call Link',
							value: 'createCallLink',
							description: 'Create a call link for voice or video calls',
							action: 'Create a call link',
						},
						{
							name: 'Get',
							value: 'getCall',
							description: 'Get information about an ongoing or finished call',
							action: 'Get call',
						},
						// 22 Eki 2026: doc Call Operations
						{
							name: 'Get Many',
							value: 'getCalls',
							description: 'List the call history',
							action: 'Get calls',
						},
						{
							name: 'Reject',
							value: 'rejectCall',
							description: 'Reject an incoming call',
							action: 'Reject an incoming call',
						},
						{
							name: 'Start',
							value: 'startCall',
							description: 'Start an outgoing ping call that auto-ends after the duration',
							action: 'Start call',
						},
					],
					default: 'rejectCall',
				},
				{
					displayName: 'Call ID',
					name: 'callId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['call'],
							operation: ['getCall'],
						},
					},
					default: '',
					placeholder: '52E7B94C1F38A0D26C795DA3408E719B',
				},
				{
					displayName: 'To Phone Number',
					name: 'callToNumber',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['call'],
							operation: ['startCall'],
						},
					},
					default: '',
					placeholder: '905301234567',
					description: 'Recipient phone number with country code, no special characters',
				},
				{
					displayName: 'Ring Duration (Seconds)',
					name: 'callDuration',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['call'],
							operation: ['startCall'],
						},
					},
					default: 5,
					description: 'Ring duration in seconds (0-30). The call auto-ends after this time.',
				},
				{
					displayName: 'Full',
					name: 'callFull',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['call'],
							operation: ['getCalls'],
						},
					},
					default: false,
					description: 'Whether to return up to 100 records per page with full contact info',
				},
				{
					displayName: 'Page',
					name: 'callPage',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['call'],
							operation: ['getCalls'],
						},
					},
					default: 0,
					description: 'Page number (0 = first page)',
				},
				{
					displayName: 'Oldest First',
					name: 'callSort',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['call'],
							operation: ['getCalls'],
						},
					},
					default: false,
					description: 'Whether to sort calls from oldest to newest (default is newest first)',
				},
				// Call parameters
				{
					displayName: 'Call ID',
					name: 'callId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['call'],
							operation: ['rejectCall'],
						},
					},
					default: '',
					placeholder: 'Enter call ID from webhook',
					description: 'The unique identifier of the call, obtained from webhook notification payload',
				},
				{
					displayName: 'Call Type',
					name: 'callType',
					type: 'options',
					required: true,
					displayOptions: {
						show: {
							resource: ['call'],
							operation: ['createCallLink'],
						},
					},
					options: [
						{
							name: 'Voice',
							value: 'voice',
						},
						{
							name: 'Video',
							value: 'video',
						},
					],
					default: 'video',
					description: 'Type of the call - must be either voice or video',
				},
				{
					displayName: 'Timestamp',
					name: 'timestamp',
					type: 'number',
					required: true,
					displayOptions: {
						show: {
							resource: ['call'],
							operation: ['createCallLink'],
						},
					},
					default: 0,
					placeholder: '={{ Math.floor(Date.now() / 1000) + 3600 }}',
					description: 'Future timestamp for the scheduled call (Unix timestamp in seconds). Must be in the future, e.g. the expression {{ Math.floor(Date.now() / 1000) + 3600 }} for one hour from now.',
				},
				// ACCOUNT OPERATIONS
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['account'],
						},
					},
					options: [
						{
							name: 'Add Phone',
							value: 'addPhone',
							description: 'Add new phone to product',
							action: 'Add phone',
						},
						{
							name: 'Get Logs (All Phones)',
							value: 'getLogs',
							description: 'Get logs of all phones',
							action: 'Get logs',
						},
						{
							name: 'Get Logs (Specific Phone)',
							value: 'getPhoneLogs',
							description: 'Get logs of specific phone',
							action: 'Get phone logs',
						},
						{
							name: 'Get Product Info',
							value: 'getProductInfo',
							description: 'Get product information',
							action: 'Get product info',
						},
						{
							name: 'List Phones',
							value: 'listPhones',
							description: 'List all registered phones',
							action: 'List phones',
						},
						{
							name: 'Set Ack Preference',
							value: 'setAckPreference',
							description: 'Enable or disable acknowledgment notifications',
							action: 'Set ack preference',
						},
						{
							name: 'Set Webhook',
							value: 'setWebhook',
							description: 'Set webhook URL for receiving messages and events',
							action: 'Set webhook',
						},
					],
					default: 'getProductInfo',
				},
				// Phone ID for getPhoneLogs operation
				{
					displayName: 'Phone ID',
					name: 'logsPhoneId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['getPhoneLogs'],
						},
					},
					default: '',
					placeholder: '12',
					description: 'Phone ID to get logs for',
				},
				// 22 Eki 2026: doc /logs sorgu alanlari (page, type, pageLimit, from, to, after)
				{
					displayName: 'Page',
					name: 'logsPage',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['getLogs', 'getPhoneLogs'],
						},
					},
					default: 0,
					description: 'Page number (0 = first page). For large exports use After instead; deep pages are slower.',
				},
				{
					displayName: 'Type',
					name: 'logsType',
					type: 'options',
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['getLogs', 'getPhoneLogs'],
						},
					},
					options: [
						{ name: 'All', value: '' },
						{ name: 'Incoming', value: 'incoming' },
						{ name: 'Outgoing', value: 'outgoing' },
					],
					default: '',
					description: 'Filter logs by type',
				},
				{
					displayName: 'Page Limit',
					name: 'logsPageLimit',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['getLogs', 'getPhoneLogs'],
						},
					},
					default: 0,
					description: 'Number of records per page (max 200). 0 = API default.',
				},
				{
					displayName: 'From',
					name: 'logsFrom',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['getLogs', 'getPhoneLogs'],
						},
					},
					default: '',
					placeholder: '2026-09-22T00:00:00Z',
					description: 'Start of the time range: ISO 8601 or unix timestamp',
				},
				{
					displayName: 'To',
					name: 'logsTo',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['getLogs', 'getPhoneLogs'],
						},
					},
					default: '',
					placeholder: '2026-09-23T00:00:00Z',
					description: 'End of the time range, same format as From',
				},
				{
					displayName: 'After',
					name: 'logsAfter',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['getLogs', 'getPhoneLogs'],
						},
					},
					default: '',
					description: 'Cursor for the next page (next value from the previous response). When used, Page is ignored.',
				},
				// SESSION OPERATIONS
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['session'],
						},
					},
					options: [
						{
							name: 'Connect with Phone Number',
							value: 'connectWithPhoneNumber',
							description: 'Connect with phone number instead of QR',
							action: 'Connect with phone number',
						},
						// 22 Eki 2026: doc Session Information Getters
						{
							name: 'Get New Chat Limit',
							value: 'getNewChatLimit',
							description: 'Get the remaining new chat limit of the phone',
							action: 'Get new chat limit',
						},
						{
							name: 'Get QR Code',
							value: 'getQRCode',
							description: 'Get QR code for session',
							action: 'Get QR code',
						},
						{
							name: 'Get Screen',
							value: 'getScreen',
							description: 'Get session screen screenshot',
							action: 'Get screen',
						},
						{
							name: 'Get Status',
							value: 'getStatus',
							description: 'Get session status',
							action: 'Get session status',
						},
						{
							name: 'Logout',
							value: 'logout',
							description: 'Logout from session',
							action: 'Logout',
						},
					],
					default: 'getStatus',
				},
				// SESSION CONTROL OPERATIONS
				{
					displayName: 'Operation',
					name: 'operation',
					type: 'options',
					noDataExpression: true,
					displayOptions: {
						show: {
							resource: ['sessionControl'],
						},
					},
					options: [
						{
							name: 'Factory Reset',
							value: 'factoryReset',
							description: 'Factory resets phone instance to new created instance state',
							action: 'Factory reset phone',
						},
						{
							name: 'Get Config',
							value: 'getConfig',
							description: 'Get phone specific config for webhook and ack_delivery',
							action: 'Get phone config',
						},
						{
							name: 'Redeploy',
							value: 'redeploy',
							description: 'Redeploys docker instance of your phone to reboot the instance',
							action: 'Redeploy phone instance',
						},
						{
							name: 'Set Config',
							value: 'setConfig',
							description: 'Set phone specific config for webhook and ack_delivery',
							action: 'Set phone config',
						},
					],
					default: 'redeploy',
				},
				{
					displayName: 'Webhook URL',
					name: 'phoneWebhookUrl',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['sessionControl'],
							operation: ['setConfig'],
						},
					},
					default: '',
					placeholder: 'https://myserver.com/webhook',
					description: 'Phone specific webhook URL. If empty, product webhook config will be used for delivery.',
				},
				{
					displayName: 'Enable Acknowledgments',
					name: 'phoneAckDelivery',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['sessionControl'],
							operation: ['setConfig'],
						},
					},
					default: false,
					description: 'Whether to enable acknowledgment delivery for this phone',
				},
				// Account Parameters
				{
					displayName: 'Phone Number',
					name: 'phoneNumber',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['addPhone'],
						},
					},
					default: '',
					placeholder: '905301234567',
					description: 'Phone number to add (optional). If not provided, will be set when QR is scanned.',
				},
				// Set Webhook Parameters
				{
					displayName: 'Webhook URL',
					name: 'webhookUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['setWebhook'],
						},
					},
					default: '',
					placeholder: 'https://myserver.com/webhook',
					description: 'URL where webhook events will be sent',
				},
				// Set Ack Preference Parameters
				{
					displayName: 'Enable Acknowledgments',
					name: 'ackDelivery',
					type: 'boolean',
					required: true,
					displayOptions: {
						show: {
							resource: ['account'],
							operation: ['setAckPreference'],
						},
					},
					default: false,
					description: 'Whether to enable acknowledgment notifications for message delivery',
				},
				// Session Parameters
				{
					displayName: 'Phone Number',
					name: 'phoneNumber',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['session'],
							operation: ['connectWithPhoneNumber'],
						},
					},
					default: '',
					placeholder: '905301234567',
					description: 'Phone number to connect with (without country code prefix like +)',
				},
				{
					displayName: 'Message Type',
					name: 'messageType',
					type: 'options',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
						},
					},
					options: [
						{
							name: 'Buttons',
							value: 'buttons',
							description: 'Send buttons message',
						},
						{
							name: 'Carousel',
							value: 'carousel',
							description: 'Send a carousel message with interactive cards',
						},
						{
							name: 'Catalog',
							value: 'catalog',
							description: 'Send a catalog message',
						},
						{
							name: 'Channel Admin Invite',
							value: 'channelAdminInvite',
							description: 'Send a channel admin invitation message to a phone number',
						},
						{
							name: 'Channel Audio',
							value: 'channelAudio',
							description: 'Send an audio message to a channel',
						},
						{
							name: 'Channel Delete Message',
							value: 'channelDelete',
							description: 'Delete a message from a channel',
						},
						{
							name: 'Channel Invite',
							value: 'channelInvite',
							description: 'Send a channel invitation message to a phone number',
						},
						{
							name: 'Channel Link',
							value: 'channelLink',
							description: 'Send a link message to a channel',
						},
						{
							name: 'Channel Media',
							value: 'channelMedia',
							description: 'Send a media message (image/video/document/gif) to a channel',
						},
						{
							name: 'Channel Poll',
							value: 'channelPoll',
							description: 'Send a poll to a channel',
						},
						{
							name: 'Channel Question',
							value: 'channelQuestion',
							description: 'Send a question to a channel',
						},
						{
							name: 'Channel Quiz',
							value: 'channelQuiz',
							description: 'Send a quiz to a channel',
						},
						{
							name: 'Channel Sticker',
							value: 'channelSticker',
							description: 'Send a sticker to a channel',
						},
						{
							name: 'Channel Text',
							value: 'channelText',
							description: 'Send a text message to a channel',
						},
						{
							name: 'Comment',
							value: 'comment',
							description: 'Post a comment under an announcement message in a community announcement group',
						},
						{
							name: 'Contact',
							value: 'contact',
							description: 'Send WhatsApp contact',
						},
						{
							name: 'Delete',
							value: 'delete',
							description: 'Delete a message',
						},
						{
							name: 'Edit',
							value: 'edit',
							description: 'Edit a message',
						},
						{
							name: 'Event',
							value: 'createEvent',
							description: 'Create an event message',
						},
						{
							name: 'Forward',
							value: 'forward',
							description: 'Forward a message',
						},
						{
							name: 'Group Invite',
							value: 'groupInvite',
							description: 'Send group invitation message',
						},
						{
							name: 'Link',
							value: 'link',
							description: 'Send a link with preview',
						},
						{
							name: 'List',
							value: 'list',
							description: 'Send a list message',
						},
						{
							name: 'Location',
							value: 'location',
							description: 'Send a location',
						},
						{
							name: 'Media (Image/Video/Audio/Document)',
							value: 'media',
							description: 'Send media files (image, video, audio, document)',
						},
						{
							name: 'Pin Message',
							value: 'pinMessage',
							description: 'Pin or unpin a message in group',
						},
						{
							name: 'Poll',
							value: 'poll',
							description: 'Send a poll message',
						},
						{
							name: 'Product',
							value: 'product',
							description: 'Send a product from catalog',
						},
						{
							name: 'Reaction',
							value: 'reaction',
							description: 'React to a message',
						},
						{
							name: 'Reply Message',
							value: 'reply',
							description: 'Reply to any message with text',
						},
						{
							name: 'Short Video',
							value: 'shortVideo',
							description: 'Send short video message',
						},
						{
							name: 'Star Message',
							value: 'star',
							description: 'Star or unstar a message',
						},
						{
							name: 'Sticker',
							value: 'sticker',
							description: 'Send a sticker',
						},
						{
							name: 'Story Media Reply',
							value: 'story_media',
							description: 'Reply to a story with media',
						},
						{
							name: 'Story Text Reply',
							value: 'story_text',
							description: 'Reply to a story with text',
						},
						{
							name: 'Text',
							value: 'text',
							description: 'Send a text message',
						},
						{
							name: 'Unreaction',
							value: 'unreact',
							description: 'Remove reaction from a message',
						},
						{
							name: 'vCard (Contact)',
							value: 'vcard',
							description: 'Send contact as vCard',
						},
					],
					default: 'text',
				},
				{
					displayName: 'To Phone Number',
					name: 'toPhoneNumber',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
						},
					},
					default: '',
					placeholder: '90xxxxxxxxxx',
					description:
						'Phone number to send the message to (or group ID for group messages). For Channel Text/Media/Link/Poll/Question/Quiz/Sticker/Audio/Delete types this is the channel ID (e.g. 120363204759413821@newsletter). For Channel Invite / Channel Admin Invite this is the recipient phone number; the channel is given in the Channel ID field. For Comment this is the community announcement group ID (e.g. 1203...@g.us).',
				},
				// Common Parameters for All Message Types
				{
					displayName: 'Skip Duplicate Filter',
					name: 'skipFilter',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
						},
					},
					default: false,
					description: 'Whether to skip the duplicate message filter (optional)',
				},
				// Text Message Specific Parameters
				{
					displayName: 'Duration (Text Only)',
					name: 'duration',
					type: 'number',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['text'],
						},
					},
					default: undefined,
					placeholder: '3',
					description: 'Typing duration in seconds (1-30, optional)',
					typeOptions: {
						minValue: 1,
						maxValue: 30,
					},
				},
				{
					displayName: 'Typing Indicator (Text Only)',
					name: 'typing',
					type: 'options',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['text'],
						},
					},
					options: [
						{
							name: 'None',
							value: '',
						},
						{
							name: 'Typing',
							value: 'typing',
						},
						{
							name: 'Recording',
							value: 'recording',
						},
					],
					default: '',
					description: 'Show typing or recording indicator (optional)',
				},
				{
					displayName: 'Mention Everyone (Group Only)',
					name: 'mentionEveryone',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['text'],
						},
					},
					default: false,
					description:
						'Whether to mention everyone in a group with @all (prepended to the message if not already present). Can be combined with individual @number mentions. Works in groups under 33 participants or when the sender is an admin, otherwise sent as plain text.',
				},
				// Media Message Parameters
				{
					displayName: 'Media Caption',
					name: 'mediaCaption',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['media'],
						},
					},
					default: '',
					placeholder: 'Optional caption for media',
					description: 'Caption text for media messages (optional)',
				},
				{
					displayName: 'Media Filename',
					name: 'mediaFilename',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['media'],
						},
					},
					default: '',
					placeholder: 'custom_filename.pdf',
					description: 'Custom filename for media (optional)',
				},
				{
					displayName: 'High Definition',
					name: 'isHd',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['media'],
						},
					},
					default: false,
					description: 'Whether to send media in high definition (optional)',
				},
				{
					displayName: 'Is GIF',
					name: 'isGif',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['media'],
						},
					},
					default: false,
					description: 'Whether to mark media as a GIF animation (optional)',
				},
				// TEXT MESSAGE PARAMETERS
				{
					displayName: 'Message',
					name: 'messageText',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['text', 'media', 'sticker', 'shortVideo', 'groupInvite', 'createEvent', 'story_text', 'story_media', 'reply'],
						},
					},
					default: '',
					description: 'Message content (text, URL, or content for the selected message type)',
					typeOptions: {
						rows: 4,
					},
				},
				{
					displayName: 'Product ID',
					name: 'productId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['product'],
						},
					},
					default: '',
					placeholder: '3121315354601301',
					description: 'Product ID from your WhatsApp Business catalog',
				},
				// LINK MESSAGE PARAMETERS
				{
					displayName: 'Link URL',
					name: 'linkUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['link'],
						},
					},
					default: '',
					placeholder: 'https://maytapi.com/',
					description: 'URL of the link to send',
				},
				{
					displayName: 'Link Text',
					name: 'linkText',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['link'],
						},
					},
					default: '',
					placeholder: 'WhatsApp API',
					description: 'Optional text description for the link',
				},
				// Message ID Parameter (for forward, delete, reaction, edit operations)
				{
					displayName: 'Message ID',
					name: 'targetMessageId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['forward', 'delete', 'reaction', 'edit'],
						},
					},
					default: '',
					placeholder: 'false_905301234567@c.us_3EB0...',
					description: 'ID of the message to forward/delete/react to/edit',
				},
				// Edit Message Text
				{
					displayName: 'New Message Text',
					name: 'editMessageText',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['edit'],
						},
					},
					default: '',
					placeholder: 'Enter the new message text',
					description: 'The new text to replace the original message',
					typeOptions: {
						rows: 4,
					},
				},
				// Reaction Emoji Parameter
				{
					displayName: 'Reaction Emoji',
					name: 'reactionEmoji',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['reaction'],
						},
					},
					default: '👍',
					placeholder: '😀',
					description: 'Emoji to use as reaction',
				},
				// IMAGE MESSAGE PARAMETERS
				{
					displayName: 'Image URL',
					name: 'imageUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['image'],
						},
					},
					default: '',
					description: 'URL of the image to send',
				},
				{
					displayName: 'Image Caption',
					name: 'imageCaption',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['image'],
						},
					},
					default: '',
					description: 'Caption for the image',
				},
				// VIDEO MESSAGE PARAMETERS
				{
					displayName: 'Video URL',
					name: 'videoUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['video'],
						},
					},
					default: '',
					description: 'URL of the video to send',
				},
				{
					displayName: 'Video Caption',
					name: 'videoCaption',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['video'],
						},
					},
					default: '',
					description: 'Caption for the video',
				},
				// AUDIO MESSAGE PARAMETERS
				{
					displayName: 'Audio URL',
					name: 'audioUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['audio'],
						},
					},
					default: '',
					description: 'URL of the audio file to send',
				},
				// DOCUMENT MESSAGE PARAMETERS
				{
					displayName: 'Document URL',
					name: 'documentUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['document'],
						},
					},
					default: '',
					description: 'URL of the document to send',
				},
				{
					displayName: 'Document Caption',
					name: 'documentCaption',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['document'],
						},
					},
					default: '',
					description: 'Caption for the document',
				},
				// LOCATION MESSAGE PARAMETERS
				{
					displayName: 'Latitude',
					name: 'latitude',
					type: 'number',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['location'],
						},
					},
					default: 0,
					description: 'Latitude of the location',
				},
				{
					displayName: 'Longitude',
					name: 'longitude',
					type: 'number',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['location'],
						},
					},
					default: 0,
					description: 'Longitude of the location',
				},
				{
					displayName: 'Location Name',
					name: 'locationName',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['location'],
						},
					},
					default: '',
					description: 'Name of the location',
				},
				// vCard MESSAGE PARAMETERS
				{
					displayName: 'Display Name',
					name: 'vcardDisplayName',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['vcard'],
						},
					},
					default: '',
					placeholder: 'John Doe',
					description: 'Display name for the vCard contact',
				},
				{
					displayName: 'vCard Data',
					name: 'vcardData',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['vcard'],
						},
					},
					default: '',
					placeholder: 'BEGIN:VCARD\nVERSION:3.0\nFN;CHARSET=UTF-8:John Doe\n...',
					description: 'Complete vCard format string',
					typeOptions: {
						rows: 8,
					},
				},
				// CONTACT MESSAGE PARAMETERS
				{
					displayName: 'Contact ID(s)',
					name: 'contactIds',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['contact'],
						},
					},
					default: '',
					placeholder: '908501234567@c.us or 908501234567@c.us,908501234568@c.us',
					description: 'WhatsApp contact ID (single) or comma-separated IDs (multiple contacts)',
				},
				// POLL MESSAGE PARAMETERS
				{
					displayName: 'Poll Question',
					name: 'pollQuestion',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['poll'],
						},
					},
					default: '',
				},
				{
					displayName: 'Poll Options',
					name: 'pollOptions',
					type: 'fixedCollection',
					placeholder: 'Add Option',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['poll'],
						},
					},
					default: {
						option: [{ text: '' }, { text: '' }],
					},
					typeOptions: {
						multipleValues: true,
						minValue: 2,
						maxValue: 13,
					},
					options: [
						{
							displayName: 'Option',
							name: 'option',
							values: [
								{
									displayName: 'Option Text',
									name: 'text',
									type: 'string',
									default: '',
									placeholder: 'Enter poll option',
									description: 'Text for this poll option',
								},
							],
						},
					],
					description: 'Poll options (minimum 2, maximum 13 options)',
				},
				{
					displayName: 'Single Choice Poll',
					name: 'pollSingleChoice',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['poll'],
						},
					},
					default: true,
					description: 'Whether to allow only one choice (optional, default: true)',
				},
				// BUTTONS MESSAGE PARAMETERS
				{
					displayName: 'Button Message Body',
					name: 'buttonMessageBody',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['buttons'],
						},
					},
					default: '',
					placeholder: 'Message Body',
					description: 'The main message text for the buttons',
					typeOptions: {
						rows: 3,
					},
				},
				{
					displayName: 'Buttons JSON',
					name: 'buttonsJson',
					type: 'json',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['buttons'],
						},
					},
					default: '[{"id":"!response 1","text":"Button 1"},{"id":"!response 2","text":"Button 2"}]',
					description: 'Buttons as JSON array. For reply buttons use ID and text. For URL buttons use URL and text. For phone buttons use phoneNumber and text. For copy code buttons use code and text, e.g. {"code":"discount10","text":"Copy Code"}.',
					typeOptions: {
						rows: 5,
					},
				},
				{
					displayName: 'Button Footer',
					name: 'buttonFooter',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['buttons'],
						},
					},
					default: '',
					placeholder: 'footer',
					description: 'Optional footer text for buttons message',
				},
				{
					displayName: 'Button Title',
					name: 'buttonTitle',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['buttons'],
						},
					},
					default: '',
					placeholder: 'title',
					description: 'Optional title text for buttons message',
				},
				{
					displayName: 'Media URL',
					name: 'buttonMedia',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['buttons'],
						},
					},
					default: '',
					placeholder: 'https://cdnydm.com/wh/......',
					description: 'Optional media URL (image/video/document) to attach to the buttons message',
				},
				// LIST MESSAGE PARAMETERS
				{
					displayName: 'List Message Body',
					name: 'listMessageBody',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['list'],
						},
					},
					default: '',
					placeholder: 'Hello World!',
					description: 'The main message text for the list',
					typeOptions: {
						rows: 3,
					},
				},
				{
					displayName: 'List Sections JSON',
					name: 'listSectionsJson',
					type: 'json',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['list'],
						},
					},
					default:
						'[{"title":"Section 1","rows":[{"rowId":"1","title":"Row 1","description":"Description 1"},{"rowId":"2","title":"Row 2","description":"Description 2"}]}]',
					description: 'List sections as JSON array. Each section should have title and rows array.',
					typeOptions: {
						rows: 10,
					},
				},
				{
					displayName: 'List Button Text',
					name: 'listButtonText',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['list'],
						},
					},
					default: '',
					placeholder: 'Select Option',
					description: 'Text for the list selection button',
				},
				{
					displayName: 'List Title',
					name: 'listTitle',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['list'],
						},
					},
					default: '',
					placeholder: 'List Title',
					description: 'Optional title for the list message',
				},
				{
					displayName: 'List Footer',
					name: 'listFooter',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['list'],
						},
					},
					default: '',
					placeholder: 'footer',
					description: 'Optional footer text for the list message',
				},
				// CAROUSEL MESSAGE PARAMETERS
				{
					displayName: 'Carousel Message Body',
					name: 'carouselMessageBody',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['carousel'],
						},
					},
					default: '',
					placeholder: 'Message Body',
					description: 'The main message text for the carousel',
					typeOptions: {
						rows: 3,
					},
				},
				{
					displayName: 'Carousel Title',
					name: 'carouselTitle',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['carousel'],
						},
					},
					default: '',
					placeholder: 'title',
					description: 'Optional title text for the carousel message',
				},
				{
					displayName: 'Carousel Footer',
					name: 'carouselFooter',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['carousel'],
						},
					},
					default: '',
					placeholder: 'footer',
					description: 'Optional footer text for the carousel message',
				},
				{
					displayName: 'Cards JSON',
					name: 'carouselCardsJson',
					type: 'json',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['carousel'],
						},
					},
					default:
						'[{"title":"Card 1","body":"Card 1 body","footer":"card 1 footer","media":"https://cdnydm.com/wh/......","buttons":[{"id":"!response 1","text":"Quick Reply 1"},{"url":"https://maytapi.com","text":"Visit Website"},{"phoneNumber":"905301234567","text":"Call Us"}]}]',
					description: 'Cards as JSON array. Each card has title, body, footer (optional), media (required) and buttons[] (ID+text for reply, URL+text for link, phoneNumber+text for call). Maximum 10 cards per carousel, up to 5 buttons per card, media is required for each card.',
					typeOptions: {
						rows: 10,
					},
				},
				// CATALOG MESSAGE PARAMETERS
				{
					displayName: 'Catalog Message',
					name: 'catalogMessage',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['catalog'],
						},
					},
					default: '',
					placeholder: 'Check out our products!',
					description: 'The message text sent with the catalog',
					typeOptions: {
						rows: 3,
					},
				},
				{
					displayName: 'Catalog Title',
					name: 'catalogTitle',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['catalog'],
						},
					},
					default: '',
					placeholder: 'Our Catalog',
					description: 'Optional title for the catalog message',
				},
				{
					displayName: 'Catalog Description',
					name: 'catalogDescription',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['catalog'],
						},
					},
					default: '',
					placeholder: 'Browse our latest items',
					description: 'Optional description for the catalog message',
				},
				// COMMENT MESSAGE PARAMETERS
				{
					displayName: 'Comment Text',
					name: 'commentMessage',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['comment'],
						},
					},
					default: '',
					placeholder: 'Great news!',
					description: 'The comment text to post under the announcement message',
					typeOptions: {
						rows: 3,
					},
				},
				{
					displayName: 'Announcement Message ID',
					name: 'commentReplyTo',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['comment'],
						},
					},
					default: '',
					placeholder: 'false_1203...@g.us_3EB0A81ECEA6D47F2F13_905301234567@c.us',
					description: 'ID of the announcement message to comment on (sent as reply_to). Comments are only available in community announcement groups.',
				},
				// CHANNEL MESSAGE PARAMETERS
				{
					displayName: 'Channel ID',
					name: 'channelId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelInvite', 'channelAdminInvite'],
						},
					},
					default: '',
					placeholder: '120363204759413821@newsletter',
					description: 'ID of the channel to invite the recipient to',
				},
				{
					displayName: 'Invite Code',
					name: 'channelInviteCode',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelInvite'],
						},
					},
					default: '',
					placeholder: 'ABC123XYZ',
					description: 'Channel invite code',
				},
				{
					displayName: 'Message',
					name: 'channelMessage',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelInvite', 'channelAdminInvite', 'channelText', 'channelQuestion'],
						},
					},
					default: '',
					description: 'Message text (invitation text, channel text message or question)',
					typeOptions: {
						rows: 3,
					},
				},
				{
					displayName: 'Media URL',
					name: 'channelMediaUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelMedia', 'channelSticker', 'channelAudio'],
						},
					},
					default: '',
					placeholder: 'https://cdnydm.com/wh/......',
					description: 'URL of the media (image/video/document/gif), sticker (webp) or audio to send to the channel',
				},
				{
					displayName: 'Is GIF',
					name: 'channelIsGif',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelMedia'],
						},
					},
					default: false,
					description: 'Whether to send the media as a GIF',
				},
				{
					displayName: 'Link URL',
					name: 'channelLinkUrl',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelLink'],
						},
					},
					default: '',
					placeholder: 'https://maytapi.com/',
					description: 'URL to send to the channel with link preview',
				},
				{
					displayName: 'Caption / Text',
					name: 'channelCaption',
					type: 'string',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelMedia', 'channelLink'],
						},
					},
					default: '',
					description: 'Optional caption for media or text for link message (sent as text)',
				},
				{
					displayName: 'Question',
					name: 'channelPollQuestion',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelPoll', 'channelQuiz'],
						},
					},
					default: '',
					placeholder: 'What is the capital of France?',
					description: 'Poll or quiz question',
				},
				{
					displayName: 'Options',
					name: 'channelOptions',
					type: 'fixedCollection',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelPoll', 'channelQuiz'],
						},
					},
					typeOptions: {
						multipleValues: true,
					},
					default: {},
					options: [
						{
							displayName: 'Option',
							name: 'option',
							values: [
								{
									displayName: 'Option Text',
									name: 'text',
									type: 'string',
									default: '',
								},
							],
						},
					],
					description: 'Poll or quiz options',
				},
				{
					displayName: 'Single Choice Poll',
					name: 'channelPollSingleChoice',
					type: 'boolean',
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelPoll'],
						},
					},
					default: true,
					description: 'Whether only one option can be selected (only_one)',
				},
				{
					displayName: 'Correct Option Index',
					name: 'channelQuizCorrectOption',
					type: 'number',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelQuiz'],
						},
					},
					default: 0,
					typeOptions: {
						minValue: 0,
					},
					description: 'Zero-based index of the correct option (correct_option)',
				},
				{
					displayName: 'Message ID',
					name: 'channelDeleteMessageId',
					type: 'string',
					required: true,
					displayOptions: {
						show: {
							resource: ['message'],
							operation: ['sendMessage'],
							messageType: ['channelDelete'],
						},
					},
					default: '',
					placeholder: '50d8b950-a67f-11eb-91cc-d97af631df95',
					description: 'ID of the channel message to delete',
				},
			],
		};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		// Parametre değerleri alan tipine göre farklı (string, number, boolean, collection) olduğundan
		// tek noktadan gevşek tipli okunur.
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const getParam = (name: string, index: number, fallback?: unknown): any =>
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			this.getNodeParameter(name, index, fallback as any);

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = getParam('resource', i) as string;
				const operation = getParam('operation', i) as string;

				const credentials = await this.getCredentials('maytapiApi');
				// Get Phone ID from user selection (not needed for account operations)
				let phoneId: string | undefined;

				if (resource !== 'account') {
					const phoneIdSource = getParam('phoneIdSource', i) as string;

					if (phoneIdSource === 'custom') {
						phoneId = getParam('customPhoneId', i) as string;
					} else {
						phoneId = credentials?.phoneId as string | undefined;
					}

					if (!phoneId) {
						throw new NodeOperationError(this.getNode(), 'Phone ID is required. Please provide it in credentials or select custom Phone ID.', {
							itemIndex: i,
						});
					}
				}

				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				let responseData: any;

				// MESSAGE OPERATIONS
				if (resource === 'message' && operation === 'sendMessage') {
					const toPhoneNumber = getParam('toPhoneNumber', i);
					const messageType = getParam('messageType', i);
					const skipFilter = getParam('skipFilter', i, false);

					// Base body according to API doc
					const body: IDataObject = {
						to_number: toPhoneNumber,
						type: messageType,
					};

					// Add skip_filter if true (doc: skip duplicate filter)
					if (skipFilter) {
						body.skip_filter = true;
					}

					// Build message body according to API doc examples
					switch (messageType) {
						case 'text': {
							const messageText = getParam('messageText', i);
							body.message = messageText;

							// Text-specific optional parameters
							const duration = getParam('duration', i, '');
							const typing = getParam('typing', i, '');
							const replyToText = getParam('replyToText', i, '');
							const mentionEveryone = getParam('mentionEveryone', i, false);

							// Doc (Mention Everyone Message): grupta herkesi etiketlemek için mesaja @all eklenir
							if (mentionEveryone && !/(^|\s)@all(\s|$)/.test(String(body.message))) {
								body.message = `@all ${body.message}`;
							}

							if (duration && duration >= 1 && duration <= 30) {
								body.duration = duration;
							}
							if (typing) {
								body.typing = typing;
							}
							if (replyToText) {
								body.reply_to = replyToText;
							}
							break;
						}

						case 'media': {
							// Media can be image, video, audio, document
							const mediaUrl = getParam('messageText', i);
							const mediaCaption = getParam('mediaCaption', i, '');
							const mediaFilename = getParam('mediaFilename', i, '');
							const isHd = getParam('isHd', i, false);
							const isGif = getParam('isGif', i, false);

							body.message = mediaUrl;
							if (mediaCaption) body.text = mediaCaption;
							if (mediaFilename) body.filename = mediaFilename;
							if (isHd) body.isHd = true;
							if (isGif) body.isGif = true;

							const replyToMedia = getParam('replyToText', i, '');
							if (replyToMedia) {
								body.reply_to = replyToMedia;
							}
							break;
						}

						case 'poll': {
							const pollMessage = getParam('pollQuestion', i);
							const pollOptionsData = getParam('pollOptions', i, { option: [] });
							const pollSingleChoice = getParam('pollSingleChoice', i, true);

							// Extract option texts from fixedCollection
							const options = (pollOptionsData.option || []).map((option: { text: string }) => option.text).filter((text: string) => text && text.trim());

							if (options.length < 2) {
								throw new NodeOperationError(this.getNode(), 'Poll must have at least 2 options');
							}
							if (options.length > 13) {
								throw new NodeOperationError(this.getNode(), 'Poll can have maximum 13 options');
							}

							body.message = pollMessage;
							body.options = options;
							if (!pollSingleChoice) body.only_one = false;

							const replyToPoll = getParam('replyToText', i, '');
							if (replyToPoll) {
								body.reply_to = replyToPoll;
							}
							break;
						}

						case 'location': {
							const latitude = getParam('latitude', i);
							const longitude = getParam('longitude', i);
							const locationText = getParam('locationName', i, '');
							body.latitude = latitude.toString();
							body.longitude = longitude.toString();
							if (locationText) body.text = locationText;
							break;
						}

						case 'vcard': {
							const vcardDisplayName = getParam('vcardDisplayName', i);
							const vcardDataString = getParam('vcardData', i);

							body.message = {
								displayName: vcardDisplayName,
								vcard: vcardDataString,
							};
							break;
						}

						case 'contact': {
							const contactIds = getParam('contactIds', i);

							// Support both single and multi contact
							if (contactIds.includes(',')) {
								// Multi contact - split and clean
								const contactArray = contactIds
									.split(',')
									.map((id: string) => id.trim())
									.filter((id: string) => id);
								body.message = contactArray;
							} else {
								// Single contact
								body.message = contactIds.trim();
							}
							break;
						}

						case 'link': {
							const linkUrl = getParam('linkUrl', i);
							const linkText = getParam('linkText', i, '');
							body.message = linkUrl;
							if (linkText) body.text = linkText;
							break;
						}

						case 'sticker': {
							const stickerUrl = getParam('messageText', i);
							body.message = stickerUrl;
							break;
						}

						case 'shortVideo': {
							const shortVideoUrl = getParam('messageText', i);
							body.message = shortVideoUrl;
							break;
						}

						case 'product': {
							const productId = getParam('productId', i);
							body.productId = productId;
							break;
						}

						case 'buttons': {
							const buttonsMessage = getParam('buttonMessageBody', i);
							const buttonsJson = getParam('buttonsJson', i);
							const buttonFooter = getParam('buttonFooter', i, '');
							const buttonTitle = getParam('buttonTitle', i, '');
							const buttonMedia = getParam('buttonMedia', i, '');

							body.message = buttonsMessage;

							// Parse JSON buttons
							let buttons = [];
							try {
								buttons = JSON.parse(buttonsJson);
							} catch (error) {
								throw new NodeOperationError(this.getNode(), `Invalid JSON in Buttons: ${error.message}`);
							}
							body.buttons = buttons;

							if (buttonFooter) body.footer = buttonFooter;
							if (buttonTitle) body.title = buttonTitle;
							// Doc: isteğe bağlı media (resim/video/doküman URL'si)
							if (buttonMedia) body.media = buttonMedia;
							break;
						}

						case 'list': {
							const listMessage = getParam('listMessageBody', i);
							const listSectionsJson = getParam('listSectionsJson', i);
							const listButtonText = getParam('listButtonText', i);
							const listTitle = getParam('listTitle', i, '');
							const listFooter = getParam('listFooter', i, '');

							body.message = listMessage;
							body.button_text = listButtonText;

							// Parse JSON sections
							let sections = [];
							try {
								sections = JSON.parse(listSectionsJson);
							} catch (error) {
								throw new NodeOperationError(this.getNode(), `Invalid JSON in List Sections: ${error.message}`);
							}
							body.sections = sections;

							if (listTitle) body.title = listTitle;
							if (listFooter) body.footer = listFooter;
							break;
						}

						case 'carousel': {
							const carouselMessage = getParam('carouselMessageBody', i);
							const carouselCardsJson = getParam('carouselCardsJson', i);
							const carouselTitle = getParam('carouselTitle', i, '');
							const carouselFooter = getParam('carouselFooter', i, '');

							body.message = carouselMessage;

							// Parse JSON cards (doc: max 10 kart, kart başına max 5 buton, her kartta media zorunlu)
							let cards = [];
							try {
								cards = JSON.parse(carouselCardsJson);
							} catch (error) {
								throw new NodeOperationError(this.getNode(), `Invalid JSON in Cards: ${error.message}`);
							}
							body.cards = cards;

							if (carouselTitle) body.title = carouselTitle;
							if (carouselFooter) body.footer = carouselFooter;
							break;
						}

						case 'catalog': {
							const catalogMessage = getParam('catalogMessage', i);
							const catalogTitle = getParam('catalogTitle', i, '');
							const catalogDescription = getParam('catalogDescription', i, '');

							body.message = catalogMessage;
							if (catalogTitle) body.title = catalogTitle;
							if (catalogDescription) body.description = catalogDescription;
							break;
						}

						case 'comment': {
							// Doc: to_number duyuru grubu, reply_to duyuru mesajının id'si
							const commentMessage = getParam('commentMessage', i);
							const commentReplyTo = getParam('commentReplyTo', i);

							body.message = commentMessage;
							body.reply_to = commentReplyTo;
							break;
						}

						// KANAL MESAJLARI (doc: type değerleri channel_* şeklinde)
						case 'channelInvite': {
							body.type = 'channel_invite';
							body.channelId = getParam('channelId', i);
							body.inviteCode = getParam('channelInviteCode', i);
							const channelInviteMessage = getParam('channelMessage', i, '');
							if (channelInviteMessage) body.message = channelInviteMessage;
							break;
						}

						case 'channelAdminInvite': {
							body.type = 'channel_admin_invite';
							body.channelId = getParam('channelId', i);
							const channelAdminInviteMessage = getParam('channelMessage', i, '');
							if (channelAdminInviteMessage) body.message = channelAdminInviteMessage;
							break;
						}

						case 'channelText': {
							body.type = 'channel_text';
							body.message = getParam('channelMessage', i);
							break;
						}

						case 'channelMedia': {
							body.type = 'channel_media';
							body.message = getParam('channelMediaUrl', i);
							const channelMediaCaption = getParam('channelCaption', i, '');
							const channelIsGif = getParam('channelIsGif', i, false);
							if (channelMediaCaption) body.text = channelMediaCaption;
							if (channelIsGif) body.isGif = true;
							break;
						}

						case 'channelLink': {
							body.type = 'channel_link';
							body.message = getParam('channelLinkUrl', i);
							const channelLinkText = getParam('channelCaption', i, '');
							if (channelLinkText) body.text = channelLinkText;
							break;
						}

						case 'channelPoll': {
							body.type = 'channel_poll';
							body.message = getParam('channelPollQuestion', i);
							const channelPollOptionsData = getParam('channelOptions', i, { option: [] });
							const channelPollSingleChoice = getParam('channelPollSingleChoice', i, true);

							const channelPollOptions = (channelPollOptionsData.option || []).map((option: { text: string }) => option.text).filter((text: string) => text && text.trim());

							if (channelPollOptions.length < 2) {
								throw new NodeOperationError(this.getNode(), 'Channel poll must have at least 2 options');
							}

							body.options = channelPollOptions;
							if (!channelPollSingleChoice) body.only_one = false;
							break;
						}

						case 'channelQuestion': {
							body.type = 'channel_question';
							body.message = getParam('channelMessage', i);
							break;
						}

						case 'channelQuiz': {
							body.type = 'channel_quiz';
							body.message = getParam('channelPollQuestion', i);
							const channelQuizOptionsData = getParam('channelOptions', i, { option: [] });
							const channelQuizCorrectOption = getParam('channelQuizCorrectOption', i, 0);

							const channelQuizOptions = (channelQuizOptionsData.option || []).map((option: { text: string }) => option.text).filter((text: string) => text && text.trim());

							if (channelQuizOptions.length < 2) {
								throw new NodeOperationError(this.getNode(), 'Channel quiz must have at least 2 options');
							}
							if (channelQuizCorrectOption < 0 || channelQuizCorrectOption >= channelQuizOptions.length) {
								throw new NodeOperationError(this.getNode(), `Correct option index must be between 0 and ${channelQuizOptions.length - 1}`);
							}

							body.options = channelQuizOptions;
							body.correct_option = channelQuizCorrectOption;
							break;
						}

						case 'channelSticker': {
							body.type = 'channel_sticker';
							body.message = getParam('channelMediaUrl', i);
							break;
						}

						case 'channelAudio': {
							body.type = 'channel_audio';
							body.message = getParam('channelMediaUrl', i);
							break;
						}

						case 'channelDelete': {
							body.type = 'channel_delete_message';
							body.message = getParam('channelDeleteMessageId', i);
							break;
						}

						case 'reaction': {
							const messageId = getParam('targetMessageId', i);
							const emoji = getParam('reactionEmoji', i);
							body.message = emoji;
							body.reply_to = messageId;
							break;
						}

						case 'forward': {
							const forwardMessageId = getParam('targetMessageId', i);
							body.message = forwardMessageId;
							break;
						}

						case 'delete': {
							const deleteMessageId = getParam('targetMessageId', i);
							body.message = deleteMessageId;
							break;
						}

						case 'edit': {
							const editMessageId = getParam('targetMessageId', i);
							const editText = getParam('editMessageText', i);
							body.message = editText;
							body.reply_to = editMessageId;
							break;
						}

						case 'groupInvite': {
							const groupId = getParam('groupId', i);
							const inviteMessage = getParam('messageText', i);
							body.groupId = groupId;
							body.message = inviteMessage;
							break;
						}

						case 'pinMessage': {
							const pinAction = getParam('pinAction', i);
							const replyToPin = getParam('replyTo', i);
							body.action = pinAction;
							body.reply_to = replyToPin;
							if (pinAction === 1) {
								const pinDuration = getParam('pinDuration', i);
								body.duration = pinDuration;
							}
							break;
						}

						case 'star': {
							const starAction = getParam('starAction', i);
							const replyToStar = getParam('replyTo', i);
							body.action = starAction;
							body.message = replyToStar;
							break;
						}

						case 'unreact': {
							const unreactMessageId = getParam('unreactMessageId', i);
							body.message = unreactMessageId;
							break;
						}

						case 'createEvent': {
							const eventMessage = getParam('messageText', i);
							const eventDescription = getParam('eventDescription', i);
							const eventStartTime = getParam('eventStartTime', i);
							const eventEndTime = getParam('eventEndTime', i);
							const eventLocation = getParam('eventLocation', i, '');

							body.message = eventMessage;
							body.description = eventDescription;
							body.startTime = eventStartTime;
							body.endTime = eventEndTime;
							if (eventLocation) body.location = eventLocation;
							break;
						}

						case 'story_text': {
							const storyTextMessage = getParam('messageText', i);
							const storyId = getParam('storyId', i);
							body.message = storyTextMessage;
							body.storyId = storyId;
							break;
						}

						case 'story_media': {
							const storyMediaUrl = getParam('messageText', i);
							const storyMediaId = getParam('storyId', i);
							const storyText = getParam('storyText', i, '');
							body.message = storyMediaUrl;
							body.storyId = storyMediaId;
							if (storyText) body.text = storyText;
							break;
						}

						case 'reply': {
							const replyText = getParam('messageText', i);
							const replyMessageId = getParam('replyMessageId', i);
							body.message = replyText;
							body.reply_to = replyMessageId;
							// Reply type is just text with reply_to, so type remains 'text'
							body.type = 'text';
							break;
						}

						default:
							throw new NodeOperationError(this.getNode(), 
								`Unsupported message type: ${messageType}. Supported types: text, media, poll, vcard, contact, location, link, product, buttons, list, carousel, catalog, comment, sticker, shortVideo, forward, delete, reaction, edit, groupInvite, pinMessage, star, unreact, createEvent, story_text, story_media, reply, channelInvite, channelAdminInvite, channelText, channelMedia, channelLink, channelPoll, channelQuestion, channelQuiz, channelSticker, channelAudio, channelDelete`
							);
					}

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/sendMessage`, body);
				} else if (resource === 'message' && operation === 'getMessage') {
					const messageId = getParam('messageId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getMessage/${messageId}`);
				} else if (resource === 'message' && operation === 'getMessages') {
					const conversationId = getParam('conversationId', i);
					const page = getParam('page', i, 0);
					const messageCount = getParam('messageCount', i, 20);
					const messageAuthor = getParam('messageAuthor', i, '');
					const fromMeOnly = getParam('fromMeOnly', i, false);

					const queryParams: IDataObject = {};
					if (page !== 0) queryParams.page = page;
					if (messageCount !== 20) queryParams.count = messageCount;
					if (messageAuthor) queryParams.author = messageAuthor;
					if (fromMeOnly) queryParams.fromMe = true;

					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getMessages/${conversationId}`, {}, queryParams);
				}

				// CONTACT OPERATIONS
				else if (resource === 'contact' && operation === 'getContacts') {
					// 22 Eki 2026: dokumandaki type filtresi (group | contact)
					const contactType = getParam('contactType', i, '');
					const contactQs: IDataObject = contactType ? { type: contactType } : {};
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getContacts`, {}, contactQs);
				} else if (resource === 'contact' && operation === 'getContact') {
					const conversationId = getParam('conversationId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getContacts/${conversationId}`);
				} else if (resource === 'contact' && operation === 'checkPhones') {
					const phoneNumbers = getParam('phoneNumbers', i);
					const numbersArray = phoneNumbers.split(',').map((num: string) => num.trim());
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/checkPhones`, { numbers: numbersArray });
				} else if (resource === 'contact' && operation === 'blockContact') {
					const conversationId = getParam('conversationId', i);
					const blockAction = getParam('blockAction', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/blockContact/${conversationId}`, { action: blockAction });
				} else if (resource === 'contact' && operation === 'getProfileImage') {
					const phoneNumber = getParam('phoneNumber', i);
					const queryParams: IDataObject = phoneNumber ? { number: phoneNumber } : {};
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getProfileImage`, {}, queryParams);
				} else if (resource === 'contact' && operation === 'setProfileImage') {
					const imageUrl = getParam('imageUrl', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/setProfileImage`, { image: imageUrl });
				}
				// 22 Eki 2026: dokumandaki eksik contact uclari
				else if (resource === 'contact' && operation === 'deleteProfileImage') {
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/deleteProfileImage`, {});
				} else if (resource === 'contact' && operation === 'getBlockedContacts') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getBlockContacts`);
				} else if (resource === 'contact' && (operation === 'addContact' || operation === 'editContact')) {
					const contactBody: IDataObject = {
						number: getParam('contactNumber', i),
						firstName: getParam('firstName', i),
					};
					const lastName = getParam('lastName', i, '');
					if (lastName) contactBody.lastName = lastName;
					const contactPath = operation === 'addContact' ? 'add' : 'edit';
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/contact/${contactPath}`, contactBody);
				} else if (resource === 'contact' && operation === 'removeContact') {
					const contactNumber = getParam('contactNumber', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/contact/remove`, { number: contactNumber });
				} else if (resource === 'contact' && operation === 'lidToPhone') {
					const lid = getParam('lid', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getContacts/lidToPhone/${encodeURIComponent(lid)}`);
				} else if (resource === 'contact' && operation === 'phoneToLid') {
					const contactNumber = getParam('contactNumber', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getContacts/phoneToLid/${encodeURIComponent(contactNumber)}`);
				} else if (resource === 'contact' && operation === 'phoneToUsername') {
					const contactNumber = getParam('contactNumber', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getContacts/phoneToUsername/${encodeURIComponent(contactNumber)}`);
				} else if (resource === 'contact' && operation === 'usernameToPhone') {
					const username = getParam('username', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getContacts/usernameToPhone/${encodeURIComponent(username)}`);
				} else if (resource === 'contact' && operation === 'getProfileName') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getProfileName`);
				} else if (resource === 'contact' && operation === 'setProfileName') {
					const profileBody: IDataObject = { name: getParam('profileName', i) };
					const forceForBusiness = getParam('forceForBusiness', i, false);
					if (forceForBusiness) profileBody.forceForBusiness = true;
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/setProfileName`, profileBody);
				} else if (resource === 'contact' && operation === 'getProfileAbout') {
					const targetConversationId = getParam('targetConversationId', i, '');
					const aboutPath = targetConversationId ? `/${phoneId}/getProfileAbout/${targetConversationId}` : `/${phoneId}/getProfileAbout`;
					responseData = await makeApiRequest.call(this, 'GET', aboutPath);
				} else if (resource === 'contact' && operation === 'setProfileAbout') {
					const aboutBody: IDataObject = { about: getParam('aboutText', i) };
					const aboutDuration = getParam('aboutDuration', i, 86400);
					if (aboutDuration) aboutBody.duration = aboutDuration;
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/setProfileAbout`, aboutBody);
				} else if (resource === 'contact' && operation === 'getProfileUsername') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getProfileUsername`);
				} else if (resource === 'contact' && operation === 'setProfileUsername') {
					const username = getParam('username', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/setProfileUsername`, { username });
				}
				// BUSINESS CATALOG OPERATIONS
				else if (resource === 'catalog' && operation === 'getProducts') {
					const targetConversationId = getParam('targetConversationId', i, '');
					const productsPath = targetConversationId ? `/${phoneId}/catalog/getProducts/${targetConversationId}` : `/${phoneId}/catalog/getProducts`;
					responseData = await makeApiRequest.call(this, 'GET', productsPath);
				} else if (resource === 'catalog' && operation === 'getProduct') {
					const productId = getParam('productId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/catalog/getProduct/${productId}`);
				} else if (resource === 'catalog' && (operation === 'addProduct' || operation === 'editProduct')) {
					// Doc: addProduct alanlari duz govdede, editProduct { productId, data: {...} }
					const productData: IDataObject = {};
					const productName = getParam('productName', i, '');
					const productDescription = getParam('productDescription', i, '');
					const productPrice = getParam('productPrice', i, '');
					const productCurrency = getParam('productCurrency', i, '');
					const productImageUrl = getParam('productImageUrl', i, '');
					const productUrl = getParam('productUrl', i, '');
					const productRetailerId = getParam('productRetailerId', i, '');
					const productIsHidden = getParam('productIsHidden', i, false);
					if (productName) productData.name = productName;
					if (productDescription) productData.description = productDescription;
					if (productPrice) productData.price = String(productPrice);
					if (productCurrency) productData.currency = productCurrency;
					if (productImageUrl) productData.imageUrl = productImageUrl;
					if (productUrl) productData.url = productUrl;
					if (productRetailerId) productData.retailerId = productRetailerId;
					if (productIsHidden) productData.isHidden = true;
					if (operation === 'addProduct') {
						if (!productData.name) throw new NodeOperationError(this.getNode(), 'Name is required to add a product');
						responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/catalog/addProduct`, productData);
					} else {
						const productId = getParam('productId', i);
						responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/catalog/editProduct`, { productId, data: productData });
					}
				} else if (resource === 'catalog' && operation === 'removeProduct') {
					const productId = getParam('productId', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/catalog/removeProduct`, { productId });
				} else if (resource === 'catalog' && operation === 'addProductImage') {
					const productId = getParam('productId', i);
					const productImageUrl = getParam('productImageUrl', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/catalog/addProductImage`, { productId, imageUrl: productImageUrl });
				} else if (resource === 'catalog' && operation === 'removeProductImage') {
					// Doc: imageUrl deprecated, index kullanilir
					const productId = getParam('productId', i);
					const productImageIndex = getParam('productImageIndex', i, 0);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/catalog/removeProductImage`, { productId, index: productImageIndex });
				} else if (resource === 'catalog' && operation === 'getCollections') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/catalog/getCollections`);
				} else if (resource === 'catalog' && operation === 'getCollection') {
					const collectionId = getParam('collectionId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/catalog/getCollection/${collectionId}`);
				} else if (resource === 'catalog' && operation === 'addCollection') {
					const collectionBody: IDataObject = { name: getParam('collectionName', i) };
					const productIds = getParam('productIds', i, '');
					if (productIds) {
						collectionBody.productIds = productIds
							.split(',')
							.map((id: string) => id.trim())
							.filter((id: string) => id);
					}
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/catalog/addCollection`, collectionBody);
				} else if (resource === 'catalog' && operation === 'editCollection') {
					const collectionBody: IDataObject = {
						collection_id: getParam('collectionId', i),
						name: getParam('collectionName', i),
					};
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/catalog/editCollection`, collectionBody);
				} else if (resource === 'catalog' && operation === 'removeCollection') {
					const collectionId = getParam('collectionId', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/catalog/removeCollection`, { collection_id: collectionId });
				} else if (resource === 'catalog' && (operation === 'addCollectionProducts' || operation === 'removeCollectionProducts')) {
					const collectionBody: IDataObject = {
						collection_id: getParam('collectionId', i),
						productIds: getParam('productIds', i)
							.split(',')
							.map((id: string) => id.trim())
							.filter((id: string) => id),
					};
					const collectionPath = operation === 'addCollectionProducts' ? 'addCollectionProducts' : 'removeCollectionProduct';
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/catalog/${collectionPath}`, collectionBody);
				} else if (resource === 'catalog' && operation === 'getOrders') {
					const orderQs: IDataObject = {};
					const orderPage = getParam('orderPage', i, 0);
					const orderSort = getParam('orderSort', i, false);
					const orderConversationId = getParam('orderConversationId', i, '');
					if (orderPage) orderQs.page = orderPage;
					if (orderSort) orderQs.sort = true;
					if (orderConversationId) orderQs.conversation_id = orderConversationId;
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/catalog/getOrders`, {}, orderQs);
				} else if (resource === 'catalog' && operation === 'getOrder') {
					const orderId = getParam('orderId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/catalog/getOrders/${orderId}`);
				} else if (resource === 'catalog' && operation === 'getBusinessProfile') {
					const targetConversationId = getParam('targetConversationId', i, '');
					const businessPath = targetConversationId ? `/${phoneId}/getBusinessProfile/${targetConversationId}` : `/${phoneId}/getBusinessProfile`;
					responseData = await makeApiRequest.call(this, 'GET', businessPath);
				} else if (resource === 'catalog' && operation === 'setBusinessProfile') {
					// Doc: tum alanlar istege bagli, yalniz verilenler degisir
					const businessBody: IDataObject = {};
					const businessDescription = getParam('businessDescription', i, '');
					const businessAddress = getParam('businessAddress', i, '');
					const businessEmail = getParam('businessEmail', i, '');
					const businessWebsite = getParam('businessWebsite', i, '');
					const businessHoursJson = getParam('businessHoursJson', i, '');
					if (businessDescription) businessBody.description = businessDescription;
					if (businessAddress) businessBody.address = businessAddress;
					if (businessEmail) businessBody.email = businessEmail;
					if (businessWebsite) {
						businessBody.website = businessWebsite
							.split(',')
							.map((url: string) => url.trim())
							.filter((url: string) => url);
					}
					if (businessHoursJson) {
						let businessHours;
						try {
							businessHours = typeof businessHoursJson === 'string' ? JSON.parse(businessHoursJson) : businessHoursJson;
						} catch (error) {
							throw new NodeOperationError(this.getNode(), `Invalid JSON in Business Hours: ${error.message}`);
						}
						// bos {} varsayilani gonderilmez
						if (businessHours && Object.keys(businessHours).length) businessBody.businessHours = businessHours;
					}
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/setBusinessProfile`, businessBody);
				}

				// CHAT OPERATIONS
				else if (resource === 'chat' && operation === 'getConversations') {
					const page = getParam('page', i, 0);
					const queryParams: IDataObject = page !== 0 ? { page } : {};
					// 22 Eki 2026: dokumandaki days filtresi
					const days = getParam('days', i, 0);
					if (days) queryParams.days = days;
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getConversations`, {}, queryParams);
				} else if (resource === 'chat' && operation === 'getConversation') {
					const conversationId = getParam('conversationId', i);
					const page = getParam('page', i, 0);
					const count = getParam('count', i, 20);
					const author = getParam('author', i, '');
					const fromMe = getParam('fromMe', i, false);

					const queryParams: IDataObject = {};
					if (page !== 0) queryParams.page = page;
					if (count !== 20) queryParams.count = count;
					if (author) queryParams.author = author;
					if (fromMe !== false) queryParams.fromMe = fromMe;
					// 22 Eki 2026: dokumandaki fromCache / fresh
					const fromCache = getParam('fromCache', i, false);
					const fresh = getParam('fresh', i, false);
					if (fromCache) queryParams.fromCache = true;
					if (fresh) queryParams.fresh = true;

					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getConversations/${conversationId}`, {}, queryParams);
				} else if (resource === 'chat' && operation === 'favoriteChat') {
					const conversationId = getParam('conversationId', i);
					const actionType = getParam('actionType', i);

					const body: IDataObject = {
						action: actionType,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/favoriteConversations/${conversationId}`, body);
				} else if (resource === 'chat' && operation === 'pinChat') {
					const conversationId = getParam('conversationId', i);
					const actionType = getParam('actionType', i);

					const body: IDataObject = {
						action: actionType,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/pinConversations/${conversationId}`, body);
				} else if (resource === 'chat' && operation === 'archiveChat') {
					const conversationId = getParam('conversationId', i);
					const actionType = getParam('actionType', i);

					const body: IDataObject = {
						action: actionType,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/archiveConversations/${conversationId}`, body);
				} else if (resource === 'chat' && operation === 'muteChat') {
					const conversationId = getParam('conversationId', i);
					const actionType = getParam('actionType', i);

					const body: IDataObject = {
						action: actionType,
					};

					// duration is required only when action is 'mute'
					if (actionType === 'mute') {
						let duration = getParam('duration', i);
						// 22 Eki 2026: doc saniye ister (28800 / 604800 / 0); eski workflow'lardaki string degerleri cevir
						const legacyDurations: Record<string, number> = { '8_hours': 28800, '1_week': 604800, forever: 0 };
						if (typeof duration === 'string' && legacyDurations[duration] !== undefined) duration = legacyDurations[duration];
						body.duration = duration;
					}

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/muteConversations/${conversationId}`, body);
				} else if (resource === 'chat' && operation === 'clearChat') {
					const conversationId = getParam('conversationId', i);

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/clearConversations/${conversationId}`, {});
				}
				// 22 Eki 2026: dokumandaki eksik chat uclari
				else if (resource === 'chat' && operation === 'disappearingChat') {
					const conversationId = getParam('conversationId', i);
					const ephemeral = getParam('ephemeral', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/disappearingConversations/${conversationId}`, { ephemeral });
				}
				// PRESENCE OPERATIONS
				else if (resource === 'presence' && operation === 'getPresence') {
					const conversationId = getParam('conversationId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getPresences/${conversationId}`);
				} else if (resource === 'presence' && operation === 'subscribePresence') {
					const conversationId = getParam('conversationId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/subscribePresences/${conversationId}`);
				} else if (resource === 'presence' && operation === 'sendPresence') {
					const conversationId = getParam('conversationId', i);
					const presenceType = getParam('presenceType', i);
					const presenceDuration = getParam('presenceDuration', i, 10);
					if (presenceDuration < 1 || presenceDuration > 30) {
						throw new NodeOperationError(this.getNode(), 'Presence duration must be between 1 and 30 seconds');
					}
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/sendPresences`, {
						chatId: conversationId,
						presence: presenceType,
						duration: presenceDuration,
					});
				}
				// LABEL OPERATIONS
				else if (resource === 'label' && operation === 'getLabels') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getLabels`);
				} else if (resource === 'label' && operation === 'getLabeledChats') {
					const labelId = getParam('labelId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getLabels/${labelId}`);
				} else if (resource === 'label' && operation === 'getLabelColors') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/label/getlabelColors`);
				} else if (resource === 'label' && operation === 'createLabel') {
					const labelBody: IDataObject = { label_name: getParam('labelName', i) };
					const labelColor = getParam('labelColor', i, '');
					if (labelColor) labelBody.color = labelColor;
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/createLabel`, labelBody);
				} else if (resource === 'label' && operation === 'editLabel') {
					const labelBody: IDataObject = { label_id: getParam('labelId', i) };
					const labelName = getParam('labelName', i, '');
					const labelColor = getParam('labelColor', i, '');
					if (labelName) labelBody.label_name = labelName;
					if (labelColor) labelBody.color = labelColor;
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/label/edit`, labelBody);
				} else if (resource === 'label' && operation === 'deleteLabels') {
					const labelIds = getParam('labelIds', i)
						.split(',')
						.map((id: string) => id.trim())
						.filter((id: string) => id);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/label/remove`, { label_ids: labelIds });
				} else if (resource === 'label' && (operation === 'addLabel' || operation === 'removeLabel')) {
					const labelBody: IDataObject = {
						label_id: getParam('labelId', i),
						conversation_id: getParam('conversationId', i),
					};
					const labelPath = operation === 'addLabel' ? 'addLabel' : 'removeLabel';
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/${labelPath}`, labelBody);
				}

				// GROUP OPERATIONS
				else if (resource === 'group' && operation === 'createGroup') {
					const groupName = getParam('groupName', i);
					const phoneNumbers = getParam('phoneNumbers', i);
					const sendInvite = getParam('sendInvite', i, true);
					const inviteMessage = getParam('inviteMessage', i, '');
					const groupImageUrl = getParam('groupImageUrl', i, '');

					const numbersArray = phoneNumbers.split(',').map((num: string) => num.trim());

					const body: IDataObject = {
						name: groupName,
						numbers: numbersArray,
						sendInvite: sendInvite,
					};

					if (inviteMessage) body.message = inviteMessage;
					if (groupImageUrl) body.image = groupImageUrl;

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/createGroup`, body);
				} else if (resource === 'group' && operation === 'getGroups') {
					const fullDetails = getParam('fullDetails', i, false);
					const sortGroups = getParam('sortGroups', i, false);
					const includeInvite = getParam('includeInvite', i, false);
					const pageNumber = getParam('pageNumber', i, 1);

					const queryParams: IDataObject = {};
					if (fullDetails) queryParams.full = true;
					if (sortGroups) queryParams.sort = true;
					if (includeInvite) queryParams.invite = true;
					if (pageNumber !== 1) queryParams.page = pageNumber;

					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getGroups`, {}, queryParams);
				} else if (resource === 'group' && operation === 'getGroup') {
					const groupId = getParam('groupId', i);
					const generateInvite = getParam('generateInvite', i, false);

					const queryParams: IDataObject = {};
					if (generateInvite) queryParams.invite = true;

					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getGroups/${groupId}`, {}, queryParams);
				} else if (resource === 'group' && operation === 'setGroupImage') {
					const groupId = getParam('groupId', i);
					const imageUrl = getParam('imageUrl', i);

					const body: IDataObject = {
						conversation_id: groupId,
						image: imageUrl,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/setProfileImage`, body);
				} else if (resource === 'group' && operation === 'addParticipants') {
					const groupId = getParam('groupId', i);
					const phoneNumbers = getParam('phoneNumbers', i);
					const sendInvite = getParam('sendInvite', i, true);
					const inviteMessage = getParam('inviteMessage', i, '');

					const numbersArray = phoneNumbers.split(',').map((num: string) => num.trim() + '@c.us');

					const body: IDataObject = {
						conversation_id: groupId,
						numbers: numbersArray,
						sendInvite: sendInvite,
					};

					if (inviteMessage) body.message = inviteMessage;

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/add`, body);
				} else if (resource === 'group' && operation === 'removeParticipant') {
					const groupId = getParam('groupId', i);
					const participantNumber = getParam('participantNumber', i);

					const body: IDataObject = {
						conversation_id: groupId,
						number: participantNumber + '@c.us',
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/remove`, body);
				} else if (resource === 'group' && operation === 'promoteAdmin') {
					const groupId = getParam('groupId', i);
					const participantNumber = getParam('participantNumber', i);

					const body: IDataObject = {
						conversation_id: groupId,
						number: participantNumber + '@c.us',
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/promote`, body);
				} else if (resource === 'group' && operation === 'demoteAdmin') {
					const groupId = getParam('groupId', i);
					const participantNumber = getParam('participantNumber', i);

					const body: IDataObject = {
						conversation_id: groupId,
						number: participantNumber + '@c.us',
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/demote`, body);
				} else if (resource === 'group' && operation === 'leaveGroup') {
					const groupId = getParam('groupId', i);

					const body: IDataObject = {
						conversation_id: groupId,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/leaveGroup`, body);
				} else if (resource === 'group' && operation === 'revokeInvite') {
					const groupId = getParam('groupId', i);

					const body: IDataObject = {
						conversation_id: groupId,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/revokeInvite`, body);
				} else if (resource === 'group' && operation === 'deleteProfileImage') {
					const groupId = getParam('groupId', i);

					const body: IDataObject = {
						conversation_id: groupId,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/deleteProfileImage`, body);
				} else if (resource === 'group' && operation === 'setGroupConfig') {
					const groupId = getParam('groupId', i);
					const editPermission = getParam('editPermission', i, '');
					const sendPermission = getParam('sendPermission', i, '');
					const disappearingMessages = getParam('disappearingMessages', i, false);
					const membersCanAddMembers = getParam('membersCanAddMembers', i, true);
					const approveNewMembers = getParam('approveNewMembers', i, true);
					const groupConfigName = getParam('groupConfigName', i, '');
					const groupConfigDescription = getParam('groupConfigDescription', i, '');

					const config: IDataObject = {};
					if (editPermission) config.edit = editPermission;
					if (sendPermission) config.send = sendPermission;
					if (disappearingMessages !== false) config.disappear = disappearingMessages;
					if (membersCanAddMembers !== true) config.membersCanAddMembers = membersCanAddMembers;
					if (approveNewMembers !== true) config.approveNewMembers = approveNewMembers;
					if (groupConfigName) config.name = groupConfigName;
					if (groupConfigDescription) config.description = groupConfigDescription;

					const body: IDataObject = {
						conversation_id: groupId,
						config: config,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/config`, body);
				} else if (resource === 'group' && operation === 'acceptInvite') {
					const inviteCode = getParam('inviteCode', i);

					const body: IDataObject = {
						inviteCode: inviteCode,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/acceptInvite`, body);
				} else if (resource === 'group' && operation === 'acceptInviteV4') {
					const inviteCode = getParam('inviteCode', i);
					const inviteGrp = getParam('inviteGrp', i);
					const inviteCodeExp = getParam('inviteCodeExp', i);
					const inviteFrom = getParam('inviteFrom', i);

					const body: IDataObject = {
						inviteCode: inviteCode,
						inviteGrp: inviteGrp,
						inviteCodeExp: inviteCodeExp,
						from: inviteFrom,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/acceptInviteV4`, body);
				} else if (resource === 'group' && operation === 'getApprovalRequestList') {
					const groupId = getParam('groupId', i);

					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/group/approvalRequestList/${groupId}`);
				} else if (resource === 'group' && operation === 'approveJoinRequests') {
					const groupId = getParam('groupId', i);
					const approvalPhoneNumbers = getParam('approvalPhoneNumbers', i);

					const numbersArray = approvalPhoneNumbers.split(',').map((num: string) => num.trim());

					const body: IDataObject = {
						conversation_id: groupId,
						numbers: numbersArray,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/approvalRequest/Approve`, body);
				} else if (resource === 'group' && operation === 'rejectJoinRequests') {
					const groupId = getParam('groupId', i);
					const approvalPhoneNumbers = getParam('approvalPhoneNumbers', i);

					const numbersArray = approvalPhoneNumbers.split(',').map((num: string) => num.trim());

					const body: IDataObject = {
						conversation_id: groupId,
						numbers: numbersArray,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/group/approvalRequest/Reject`, body);
				} else if (resource === 'group' && operation === 'getGroupInfoByInviteCode') {
					const groupInfoInviteCode = getParam('groupInfoInviteCode', i);

					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/group/getGroupInfoByInviteCode/${groupInfoInviteCode}`);
				}

				// QUEUE OPERATIONS
				else if (resource === 'queue' && operation === 'listQueues') {
					responseData = await makeApiRequest.call(this, 'GET', '/queues');
				} else if (resource === 'queue' && operation === 'getQueue') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/queue`);
				} else if (resource === 'queue' && operation === 'clearQueue') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/purgeQueue`, {});
				}

				// CALL OPERATIONS
				else if (resource === 'call' && operation === 'rejectCall') {
					const callId = getParam('callId', i);

					const body: IDataObject = {
						callId: callId,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/call/reject`, body);
				} else if (resource === 'call' && operation === 'createCallLink') {
					const callType = getParam('callType', i);
					const timestamp = getParam('timestamp', i);

					// Timestamp validation - must be in the future
					const currentTime = Math.floor(Date.now() / 1000);
					if (timestamp <= currentTime) {
						throw new NodeOperationError(this.getNode(), 'Timestamp must be in the future. Current time: ' + currentTime + ', provided: ' + timestamp);
					}

					const body: IDataObject = {
						callType: callType,
						timestamp: timestamp,
					};

					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/call/createCallLink`, body);
				}
				// 22 Eki 2026: doc Call Operations
				else if (resource === 'call' && operation === 'getCalls') {
					const callQs: IDataObject = {};
					const callFull = getParam('callFull', i, false);
					const callPage = getParam('callPage', i, 0);
					const callSort = getParam('callSort', i, false);
					if (callFull) callQs.full = true;
					if (callPage) callQs.page = callPage;
					if (callSort) callQs.sort = true;
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getCalls`, {}, callQs);
				} else if (resource === 'call' && operation === 'getCall') {
					const callId = getParam('callId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getCalls/${callId}`);
				} else if (resource === 'call' && operation === 'startCall') {
					const callToNumber = getParam('callToNumber', i);
					const callDuration = getParam('callDuration', i, 5);
					if (callDuration < 0 || callDuration > 30) {
						throw new NodeOperationError(this.getNode(), 'Ring duration must be between 0 and 30 seconds');
					}
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/call/start`, { to_number: callToNumber, duration: callDuration });
				}

				// COMMUNITY OPERATIONS (22 Eki 2026, doc Community Chat Operations)
				else if (resource === 'community' && operation === 'createCommunity') {
					const communityBody: IDataObject = {
						name: getParam('communityName', i),
						description: getParam('communityDescription', i),
					};
					const subGroupIds = getParam('subGroupIds', i, '');
					if (subGroupIds) {
						communityBody.subGroupIds = subGroupIds
							.split(',')
							.map((id: string) => id.trim())
							.filter((id: string) => id);
					}
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/createCommunity`, communityBody);
				} else if (resource === 'community' && operation === 'getCommunities') {
					const communityQs: IDataObject = {};
					const communityFull = getParam('communityFull', i, false);
					const communitySort = getParam('communitySort', i, false);
					const communityPage = getParam('communityPage', i, 0);
					if (communityFull) communityQs.full = true;
					if (communitySort) communityQs.sort = true;
					if (communityPage) communityQs.page = communityPage;
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getCommunities`, {}, communityQs);
				} else if (resource === 'community' && operation === 'getCommunity') {
					const communityId = getParam('communityId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getCommunities/${communityId}`);
				} else if (resource === 'community' && operation === 'communityAdd') {
					const communityBody: IDataObject = {
						conversation_id: getParam('communityId', i),
						numbers: getParam('communityNumbers', i)
							.split(',')
							.map((num: string) => num.trim())
							.filter((num: string) => num),
					};
					const communitySendInvite = getParam('communitySendInvite', i, false);
					const communityMessage = getParam('communityMessage', i, '');
					const communityForce = getParam('communityForce', i, false);
					if (communitySendInvite) communityBody.sendInvite = true;
					if (communityMessage) communityBody.message = communityMessage;
					if (communityForce) communityBody.force = true;
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/community/add`, communityBody);
				} else if (resource === 'community' && (operation === 'communityRemove' || operation === 'communityPromote' || operation === 'communityDemote')) {
					const communityBody: IDataObject = {
						conversation_id: getParam('communityId', i),
						number: getParam('communityNumber', i),
					};
					const communityPath = ({ communityRemove: 'remove', communityPromote: 'promote', communityDemote: 'demote' } as Record<string, string>)[operation];
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/community/${communityPath}`, communityBody);
				} else if (resource === 'community' && (operation === 'communityAddSubGroup' || operation === 'communityRemoveSubGroup')) {
					const communityBody: IDataObject = {
						conversation_id: getParam('communityId', i),
						subGroupIds: getParam('subGroupIds', i)
							.split(',')
							.map((id: string) => id.trim())
							.filter((id: string) => id),
					};
					const communityPath = operation === 'communityAddSubGroup' ? 'addSubGroup' : 'removeSubGroup';
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/community/${communityPath}`, communityBody);
				} else if (resource === 'community' && operation === 'communityRevokeInvite') {
					const communityId = getParam('communityId', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/community/revokeInvite`, { conversation_id: communityId });
				} else if (resource === 'community' && operation === 'communityUnjoinedSubGroups') {
					const communityId = getParam('communityId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/community/unjoinedSubGroups/${communityId}`);
				} else if (resource === 'community' && operation === 'communityJoinSubGroup') {
					const communityBody: IDataObject = {
						conversation_id: getParam('communityId', i),
						subGroupId: getParam('subGroupId', i),
					};
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/community/joinSubGroup`, communityBody);
				} else if (resource === 'community' && operation === 'deactivateCommunity') {
					const communityId = getParam('communityId', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/deactiveCommunity`, { conversation_id: communityId });
				}

				// CHANNEL OPERATIONS (22 Eki 2026, doc Channel Chat Operations)
				else if (resource === 'channel' && operation === 'createChannel') {
					const channelBody: IDataObject = { name: getParam('channelName', i) };
					if (!channelBody.name) throw new NodeOperationError(this.getNode(), 'Name is required to create a channel');
					const channelDescription = getParam('channelDescription', i, '');
					const channelImage = getParam('channelImage', i, '');
					if (channelDescription) channelBody.description = channelDescription;
					if (channelImage) channelBody.image = channelImage;
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/createChannel`, channelBody);
				} else if (resource === 'channel' && operation === 'getChannels') {
					const channelInvite = getParam('channelInvite', i, false);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getChannels`, {}, channelInvite ? { invite: true } : {});
				} else if (resource === 'channel' && operation === 'getChannel') {
					const channelConversationId = getParam('channelConversationId', i);
					const channelInvite = getParam('channelInvite', i, false);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getChannels/${channelConversationId}`, {}, channelInvite ? { invite: true } : {});
				} else if (resource === 'channel' && operation === 'deleteChannel') {
					const channelConversationId = getParam('channelConversationId', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/deleteChannel`, { conversation_id: channelConversationId });
				} else if (resource === 'channel' && operation === 'channelConfig') {
					const channelBody: IDataObject = { conversation_id: getParam('channelConversationId', i) };
					const channelName = getParam('channelName', i, '');
					const channelDescription = getParam('channelDescription', i, '');
					const channelImage = getParam('channelImage', i, '');
					if (channelName) channelBody.name = channelName;
					if (channelDescription) channelBody.description = channelDescription;
					if (channelImage) channelBody.image = channelImage;
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/channel/config`, channelBody);
				} else if (resource === 'channel' && operation === 'channelInviteCode') {
					const channelConversationId = getParam('channelConversationId', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/channel/inviteCode`, { conversation_id: channelConversationId });
				} else if (resource === 'channel' && operation === 'channelSearchByCountry') {
					const channelCountryCode = getParam('channelCountryCode', i);
					const channelPage = getParam('channelPage', i, 0);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/channel/searchByCountry/${encodeURIComponent(channelCountryCode)}`, {}, channelPage ? { page: channelPage } : {});
				} else if (resource === 'channel' && operation === 'channelSearch') {
					const channelBody: IDataObject = { text: getParam('channelSearchText', i) };
					const channelPage = getParam('channelPage', i, 0);
					if (channelPage) channelBody.page = channelPage;
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/channel/search`, channelBody);
				} else if (resource === 'channel' && operation === 'channelGetMessages') {
					const channelConversationId = getParam('channelConversationId', i);
					const channelQs: IDataObject = {};
					const channelPage = getParam('channelPage', i, 0);
					const channelCount = getParam('channelCount', i, 0);
					if (channelPage) channelQs.page = channelPage;
					if (channelCount) channelQs.count = channelCount;
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/channel/getMessages/${channelConversationId}`, {}, channelQs);
				} else if (resource === 'channel' && (operation === 'channelSubscribe' || operation === 'channelUnsubscribe')) {
					const channelConversationId = getParam('channelConversationId', i);
					const channelPath = operation === 'channelSubscribe' ? 'subscribe' : 'unsubscribe';
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/channel/${channelPath}`, { conversation_id: channelConversationId });
				} else if (resource === 'channel' && (operation === 'channelSubscribeByInviteCode' || operation === 'channelUnsubscribeByInviteCode')) {
					const channelInviteCodeValue = getParam('channelInviteCodeValue', i);
					const channelPath = operation === 'channelSubscribeByInviteCode' ? 'subscribeByInviteCode' : 'unsubscribeByInviteCode';
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/channel/${channelPath}`, { inviteCode: channelInviteCodeValue });
				} else if (resource === 'channel' && operation === 'channelGetInfoByInviteCode') {
					const channelInviteCodeValue = getParam('channelInviteCodeValue', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/channel/getInfoByInviteCode/${encodeURIComponent(channelInviteCodeValue)}`);
				} else if (resource === 'channel' && operation === 'channelStatistics') {
					const channelConversationId = getParam('channelConversationId', i);
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/channel/statistics/${channelConversationId}`);
				} else if (resource === 'channel' && (operation === 'channelDemote' || operation === 'channelRevokeAdminInvite')) {
					const channelBody: IDataObject = {
						conversation_id: getParam('channelConversationId', i),
						number: getParam('channelNumber', i),
					};
					const channelPath = operation === 'channelDemote' ? 'demote' : 'revokeAdminInvite';
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/channel/${channelPath}`, channelBody);
				} else if (resource === 'channel' && operation === 'channelAcceptAdminInvite') {
					const channelConversationId = getParam('channelConversationId', i);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/channel/acceptAdminInvite`, { conversation_id: channelConversationId });
				}

				// STORY OPERATIONS (22 Eki 2026, doc Story Operations (Beta))
				else if (resource === 'story' && operation === 'createStory') {
					const splitNumbers = (value: string): string[] =>
						value
							.split(',')
							.map((num: string) => num.trim())
							.filter((num: string) => num);
					const storyType = getParam('storyType', i);
					const storyBody: IDataObject = { type: storyType };
					const storyText = getParam('storyText', i, '');
					const storyMedia = getParam('storyMedia', i, '');
					const storyBackgroundColor = getParam('storyBackgroundColor', i, '');
					const storyContacts = getParam('storyContacts', i, '');
					const storyExcludeContacts = getParam('storyExcludeContacts', i, '');
					if (storyType === 'text' && !storyText) throw new NodeOperationError(this.getNode(), 'Text is required for a text story');
					if (storyType !== 'text' && !storyMedia) throw new NodeOperationError(this.getNode(), 'Media URL is required for media and audio stories');
					if (storyText) storyBody.text = storyText;
					if (storyMedia) storyBody.media = storyMedia;
					if (storyBackgroundColor) storyBody.backgroundColor = storyBackgroundColor;
					if (storyContacts) storyBody.contacts = splitNumbers(storyContacts);
					if (storyExcludeContacts) storyBody.excludeContacts = splitNumbers(storyExcludeContacts);
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/createStory`, storyBody);
				} else if (resource === 'story' && (operation === 'getStories' || operation === 'getContactsStories')) {
					const storyQs: IDataObject = {};
					const storyPage = getParam('storyPage', i, 0);
					const storyFull = getParam('storyFull', i, false);
					if (storyPage) storyQs.page = storyPage;
					if (storyFull) storyQs.full = true;
					let storyPath = `/${phoneId}/getStories`;
					if (operation === 'getContactsStories') {
						const storyConversationId = getParam('storyConversationId', i, '');
						storyPath = storyConversationId ? `/${phoneId}/contactsStories/${storyConversationId}` : `/${phoneId}/contactsStories`;
					}
					responseData = await makeApiRequest.call(this, 'GET', storyPath, {}, storyQs);
				} else if (resource === 'story' && operation === 'getStoryPrivacy') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getStoryPrivacy`);
				} else if (resource === 'story' && operation === 'setStoryPrivacy') {
					const storyPrivacySetting = getParam('storyPrivacySetting', i);
					const privacyBody: IDataObject = { setting: storyPrivacySetting };
					if (storyPrivacySetting !== 'contacts') {
						const storyPrivacyContacts = getParam('storyPrivacyContacts', i, '');
						const privacyContacts: string[] = storyPrivacyContacts
							.split(',')
							.map((num: string) => num.trim())
							.filter((num: string) => num);
						privacyBody.contacts = privacyContacts;
						if (!privacyContacts.length) throw new NodeOperationError(this.getNode(), 'Contacts are required for allow list and deny list');
					}
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/setStoryPrivacy`, privacyBody);
				}

				// SESSION CONTROL OPERATIONS
				else if (resource === 'sessionControl' && operation === 'redeploy') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/redeploy`);
				} else if (resource === 'sessionControl' && operation === 'factoryReset') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/factoryreset`);
				} else if (resource === 'sessionControl' && operation === 'getConfig') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/config`);
				} else if (resource === 'sessionControl' && operation === 'setConfig') {
					const phoneWebhookUrl = getParam('phoneWebhookUrl', i, '');
					const phoneAckDelivery = getParam('phoneAckDelivery', i, false);

					const body: IDataObject = {};
					if (phoneWebhookUrl) body.webhook = phoneWebhookUrl;
					body.ack_delivery = phoneAckDelivery;
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/config`, body);
				}

				// ACCOUNT OPERATIONS
				else if (resource === 'account' && operation === 'getProductInfo') {
					responseData = await makeApiRequest.call(this, 'GET', '/product');
				} else if (resource === 'account' && operation === 'addPhone') {
					const phoneNumber = getParam('phoneNumber', i) || '';
					const body: IDataObject = phoneNumber ? { number: phoneNumber } : {};
					responseData = await makeApiRequest.call(this, 'POST', '/addPhone', body);
				} else if (resource === 'account' && operation === 'listPhones') {
					responseData = await makeApiRequest.call(this, 'GET', '/listPhones');
				} else if (resource === 'account' && operation === 'setWebhook') {
					const webhookUrl = getParam('webhookUrl', i);
					const body: IDataObject = { webhook: webhookUrl };
					responseData = await makeApiRequest.call(this, 'POST', '/setWebhook', body);
				} else if (resource === 'account' && operation === 'setAckPreference') {
					const ackDelivery = getParam('ackDelivery', i);
					const body: IDataObject = { ack_delivery: ackDelivery };
					responseData = await makeApiRequest.call(this, 'POST', '/setAckPreference', body);
				} else if (resource === 'account' && (operation === 'getLogs' || operation === 'getPhoneLogs')) {
					// 22 Eki 2026: doc /logs sorgu alanlari
					const logsQs: IDataObject = {};
					const logsPage = getParam('logsPage', i, 0);
					const logsType = getParam('logsType', i, '');
					const logsPageLimit = getParam('logsPageLimit', i, 0);
					const logsFrom = getParam('logsFrom', i, '');
					const logsTo = getParam('logsTo', i, '');
					const logsAfter = getParam('logsAfter', i, '');
					if (logsPage) logsQs.page = logsPage;
					if (logsType) logsQs.type = logsType;
					if (logsPageLimit) logsQs.pageLimit = logsPageLimit;
					if (logsFrom) logsQs.from = logsFrom;
					if (logsTo) logsQs.to = logsTo;
					if (logsAfter) logsQs.after = logsAfter;
					let logsPath = '/logs';
					if (operation === 'getPhoneLogs') {
						const logsPhoneId = getParam('logsPhoneId', i);
						logsPath = `/${logsPhoneId}/logs`;
					}
					responseData = await makeApiRequest.call(this, 'GET', logsPath, {}, logsQs);
				}

				// SESSION OPERATIONS
				else if (resource === 'session' && operation === 'getStatus') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/status`);
				} else if (resource === 'session' && operation === 'getScreen') {
					// Görsel uçları için doğrudan binary istek (token credential authenticate ile eklenir)
					const imageResponse: Buffer = await makeApiRequest.call(this, 'GET', `/${phoneId}/screen`, {}, {}, true);

					const binaryData = await this.helpers.prepareBinaryData(imageResponse, `screen_${phoneId}_${Date.now()}.png`, 'image/png');

					returnData.push({
						json: { success: true, message: 'Screen captured successfully' },
						binary: { data: binaryData },
						pairedItem: { item: i },
					});
					continue;
				} else if (resource === 'session' && operation === 'getQRCode') {
					// Görsel uçları için doğrudan binary istek (token credential authenticate ile eklenir)
					const imageResponse: Buffer = await makeApiRequest.call(this, 'GET', `/${phoneId}/qrCode`, {}, {}, true);

					const binaryData = await this.helpers.prepareBinaryData(imageResponse, `qrcode_${phoneId}_${Date.now()}.png`, 'image/png');

					returnData.push({
						json: { success: true, message: 'QR Code retrieved successfully' },
						binary: { data: binaryData },
						pairedItem: { item: i },
					});
					continue;
				} else if (resource === 'session' && operation === 'logout') {
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/logout`);
				} else if (resource === 'session' && operation === 'connectWithPhoneNumber') {
					const phoneNumber = getParam('phoneNumber', i);
					const body: IDataObject = { number: phoneNumber };
					responseData = await makeApiRequest.call(this, 'POST', `/${phoneId}/connectWithPhoneNumber`, body);
				} else if (resource === 'session' && operation === 'getNewChatLimit') {
					// 22 Eki 2026: doc Session Information Getters
					responseData = await makeApiRequest.call(this, 'GET', `/${phoneId}/getNewChatLimit`);
				} else {
					throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation} for resource: ${resource}`);
				}

				returnData.push({ json: responseData || {}, pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: error.message }, pairedItem: { item: i } });
					continue;
				}
				// API hataları (NodeApiError) olduğu gibi korunur, item index eklenir
				if (error.context) {
					error.context.itemIndex = i;
				}
				throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
			}
		}

		return [returnData];
	}
}

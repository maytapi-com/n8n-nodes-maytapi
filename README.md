# @maytapi/n8n-nodes-maytapi

This is an n8n community node. It lets you use the [Maytapi](https://maytapi.com/) WhatsApp Unofficial API in your n8n workflows.

Maytapi is a WhatsApp Unofficial API that lets you send and receive WhatsApp messages and manage contacts, groups, communities, channels and stories through REST endpoints. It uses your own WhatsApp number over the WhatsApp Web protocol; no Meta approval or Business Manager account is required. Maytapi is not the official WhatsApp Business API and is not affiliated with WhatsApp or Meta.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Example workflows](#example-workflows)
[Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

1. Go to **Settings > Community Nodes**.
2. Select **Install**.
3. Enter `@maytapi/n8n-nodes-maytapi` in **Enter npm package name**.
4. Agree to the [risks](https://docs.n8n.io/integrations/community-nodes/risks/) of using community nodes.
5. Select **Install**.

After installing the node, you can use it like any other node. n8n displays the node in search results in the **Nodes** panel.

## Operations

Operation names below are as shown in the n8n editor, under each resource.

### Maytapi node

**Message**

- Send: Text, Media, Poll, vCard, Contact, Location, Link, Product, Buttons, List, Carousel, Catalog, Comment, Sticker, Short Video, Forward, Delete, Reaction, Edit, Group Invite, Pin Message, Star Message, Unreaction, Event, Story Text Reply, Story Media Reply, Reply Message, Channel Invite, Channel Admin Invite, Channel Text, Channel Media, Channel Link, Channel Poll, Channel Question, Channel Quiz, Channel Sticker, Channel Audio, Channel Delete Message
- Get, Get Many

**Contact**

- Get, Get Many, Check Phones
- Add, Edit, Remove, Block, Get Blocked Contacts
- LID to Phone, Phone to LID, Phone to Username, Username to Phone
- Get Profile Image, Set Profile Image, Delete Profile Image
- Get Profile Name, Set Profile Name, Get Profile About, Set Profile About, Get Profile Username, Set Profile Username

**Chat**

- Get Conversations, Get Conversation
- Archive, Clear, Favorite, Mute, Pin
- Set Disappearing Messages

**Label**

- Get Many, Get Labeled Chats, Get Label Colors
- Create, Edit, Delete
- Add Label to Chat, Remove Label From Chat

**Presence**

- Get, Send, Subscribe

**Business Catalog**

- Get Products, Get Product, Add Product, Edit Product, Remove Product
- Add Product Image, Remove Product Image
- Get Collections, Get Collection, Add Collection, Edit Collection, Remove Collection
- Add Collection Products, Remove Collection Products
- Get Orders, Get Order
- Get Business Profile, Set Business Profile

**Group**

- Create, Get, Get Many, Leave
- Set Group Image, Delete Profile Image, Set Group Config
- Add Participants, Remove Participant, Promote Admin, Demote Admin
- Revoke Invite, Accept Invite, Accept Invite V4, Get Group Info by Invite Code
- Get Approval Request List, Approve Join Requests, Reject Join Requests

**Community**

- Create, Get, Get Many, Deactivate
- Add Participants, Remove Participant, Promote Admin, Demote Admin
- Add Sub-Groups, Remove Sub-Groups, Get Unjoined Sub-Groups, Join Sub-Group
- Revoke Invite

**Channel**

- Create, Get, Get Many, Delete, Set Channel Config
- Get Invite Code, Get Info by Invite Code
- Search by Country, Search by Text
- Get Channel Messages, Get Statistics
- Subscribe, Unsubscribe, Subscribe by Invite Code, Unsubscribe by Invite Code
- Demote Admin, Accept Admin Invite, Revoke Admin Invite

**Story**

- Create, Get My Stories, Get Contacts Stories
- Get Story Privacy, Set Story Privacy

**Queue**

- List All Queues, Get, Clear

**Account**

- Get Product Info, Add Phone, List Phones
- Set Webhook, Set Ack Preference
- Get Logs (All Phones), Get Logs (Specific Phone)

**Session**

- Get Status, Get Screen, Get QR Code, Logout
- Connect with Phone Number, Get New Chat Limit

**Session Control**

- Redeploy, Factory Reset, Get Config, Set Config

**Call**

- Get, Get Many, Reject, Start, Create Call Link

### Maytapi Trigger node

- **Message Event**: a message is received or sent
- **Message Status (ACK)**: delivery status changes (delivered, read, played, deleted)
- **Group Member Events**: someone joins or leaves a group, group settings change
- **Call Events**: missed, incoming or outgoing calls
- **Story Events**: contacts post new stories

## Credentials

You need a Maytapi account. You can sign up at [maytapi.com](https://maytapi.com/).

1. Open the [Maytapi Console](https://console.maytapi.com/settings/token).
2. Copy your **Product ID** and **API Token**.
3. In n8n, create a new **Maytapi API** credential and enter the **Product ID** and **Token**.
4. Optionally enter a default **Phone ID** (the ID of a connected WhatsApp phone in your Maytapi console).
5. Select **Test connection** to check the credential.

## Compatibility

- Requires an n8n instance with community nodes enabled. Tested with n8n 3.6.5.
- No runtime dependencies.

## Usage

- **Phone ID per node**: every Maytapi node uses the Phone ID from the credential by default. Set **Phone ID Source** to **Custom** to use another phone of the same product.
- **Maytapi Trigger**: copy the trigger's **Production URL** from n8n and set it as the webhook URL of your product or phone in the [Maytapi console](https://console.maytapi.com/), then activate the workflow. The trigger does not change your Maytapi webhook settings by itself.
- **Bulk sending**: add a delay between messages (for example with a **Wait** node inside a **Loop Over Items** node) and only message people who agreed to hear from you.
- **AI Agent**: the Maytapi node can be connected to the n8n AI Agent as a tool.

## Example workflows

The Maytapi Trigger outputs, among others, these fields for a message event: `fromMe`, `messageType`, `messageText`, `conversation` (the chat ID to reply to), `fromNumber`, `fromName` and `messageId`. For message status events it outputs one item per status update with `messageId`, `ackStatus` and `conversation`.

### 1. Auto-reply to incoming messages

1. **Maytapi Trigger**: Events = **Message Event**. Set the trigger's Production URL as the webhook in the Maytapi console.
2. **If**: continue only when `{{ $json.fromMe }}` is `false` and `{{ $json.messageType }}` equals `text`, so the workflow does not answer its own messages.
3. **Maytapi**: Resource **Message**, Operation **Send**, Message Type **Text**, To Phone Number `{{ $('Maytapi Trigger').item.json.conversation }}`, Message `Thanks for your message! We will get back to you shortly.`

### 2. Answer WhatsApp messages with an AI agent

1. **Maytapi Trigger** and **If** as in example 1.
2. **AI Agent**: Prompt `{{ $json.messageText }}`. Connect a chat model and a **Simple Memory** node with the session key `{{ $('Maytapi Trigger').item.json.conversation }}`, so each chat keeps its own history.
3. **Maytapi**: Message → **Send**, Message Type **Text**, To Phone Number `{{ $('Maytapi Trigger').item.json.conversation }}`, Message `{{ $json.output }}`.

### 3. Send messages from a spreadsheet

1. **Manual Trigger** (or **Schedule Trigger**).
2. **Google Sheets** (or any data source): read rows with `phone` and `message` columns.
3. **Loop Over Items** with batch size 1.
4. **Maytapi**: Message → **Send**, Message Type **Text**, To Phone Number `{{ $json.phone }}`, Message `{{ $json.message }}`.
5. **Wait**: a few seconds between messages, then back to **Loop Over Items**.

Only message people who agreed to hear from you.

### 4. Track delivery and read status

1. **Maytapi Trigger**: Events = **Message Status (ACK)**.
2. Each output item has `messageId`, `ackStatus` (for example `delivered`, `read`, `played`) and `conversation`.
3. Store or update the status in a spreadsheet or database using `messageId` as the key, for example with the **Google Sheets** node's **Append or Update Row** operation.

## Resources

- [Maytapi website](https://maytapi.com/)
- [Maytapi API documentation](https://maytapi.com/whatsapp-api-documentation)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Report an issue](https://github.com/maytapi-com/n8n-nodes-maytapi/issues)

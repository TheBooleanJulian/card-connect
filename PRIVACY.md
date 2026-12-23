# Card Connect — Privacy Policy

Card Connect is a personal Telegram bot operated by Julian Cheung
(TheBooleanJulian) for his own business-networking use. It turns a photo
of a name card, sent by the bot's owner, into a saved contact.

## What data is processed

- Name-card details the owner photographs and sends to the bot: name,
  organisation, title, phone numbers, email addresses, website, address,
  and similar fields printed on the card.
- Notes the owner adds about a contact (topic discussed, requests, voice
  memos).
- The owner's Telegram chat ID, used to scope contacts to the owner.

## How data is used

- Contact details are stored in the owner's private database (Supabase,
  schema `card_connect`, accessible only to the application role).
- When the owner links a Google account, contacts are created in that
  account's Google Contacts via the Google People API
  (`https://www.googleapis.com/auth/contacts` scope). The scope is used
  only to create contacts the owner saves through the bot.
- Card text is processed by language models through the owner's private
  LLM gateway for extraction, follow-up drafting, and background intel.
  Contact data is treated as sensitive and is not sent to free-tier model
  pools.
- Optional web search (Serper) may be used to gather public background
  information about a contact's organisation.

## Sharing

Data is not sold or shared with third parties beyond the service
providers named above (Telegram, Cloudflare, Supabase, Google, and the
model providers behind the owner's gateway), each processing data only to
operate the bot.

## Retention and deletion

Contacts remain until the owner deletes them. Pending card extractions
are pruned after 7 days and conversation state after 1 day. To request
deletion of contact data, contact the operator at
juliancheung97@gmail.com.

## Contact

Julian Cheung — juliancheung97@gmail.com

# Should "Ask the Café" do it?

An LLM predicts likely text. It's good at language: understanding a question however it's worded, and writing a
friendly answer. It isn't a database, a calculator or a payment system, and it can be confidently wrong. So each
idea goes in one of three lists.

## Good fit: let the assistant do it

- Answer questions about the menu, however they're worded ("what's in a flat white?", "anything like a latte but
  stronger?")
- Write short, friendly menu descriptions for Martin to check before they go live
- Turn a customer's message ("two oat lattes and a brownie, please") into an order for the till to confirm

## Only with checks: the assistant helps, but code or a person checks it

- Allergen questions: the answer must match data/menu.json, and say "ask a member of staff" when unsure
- Recommendations: fine, as long as they never suggest something the customer said they can't eat

## Not a job for an LLM: use ordinary code or a person

- Taking card payments (the payment system does that)
- Adding up the day's takings (the till's report does that exactly)
- Today's opening hours, specials and soup (they change daily: show them from the café's own data)

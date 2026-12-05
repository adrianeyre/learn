# Bug report: missing loyalty points

**From:** the café manager, forwarding an email from a customer
**Date:** Saturday 9 May 2026

> Hi, I come in most days and I always use my loyalty card (LC-0042). This week I spent loads and my points
> look far too low. On Monday I had two lattes first thing, and a croissant with two teas after lunch. On Tuesday I
> bought four pains au chocolat for the office (paid on my phone), then two more in the afternoon. On Wednesday I
> had a latte, then a peppermint tea and a croissant later on; the card scanner wasn't working, so the new
> member of staff typed my card number in for that one. On Thursday it was a cappuccino, an orange juice and a
> latte for me and two friends (we used the app to check the menu, which was slow), and later a pain au chocolat;
> the scanner was still broken and my number was typed in again. On Friday I had a flat white and a tea, and in
> the afternoon two cappuccinos, a flat white and a lemon drizzle. I also had a STUDENT10 voucher at some point but
> I don't think I used it. The app says I have 57 points but I've spent more than £60, so I think I should have at
> least 60. Is the app broken? Or is it because I paid on my phone on Tuesday?
>
> Thanks, Alex

The orders are in `data/days/2026-05-04.jsonl` to `data/days/2026-05-08.jsonl`. Check a card's points with:

    python -m cafe points LC-0042 data/days/2026-05-04.jsonl data/days/2026-05-05.jsonl data/days/2026-05-06.jsonl data/days/2026-05-07.jsonl data/days/2026-05-08.jsonl

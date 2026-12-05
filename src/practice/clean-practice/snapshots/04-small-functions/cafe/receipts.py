import os, sys
from cafe.menu import PRICES

WIDTH = 24
CURRENCY = '£'

# Receipts
def make_receipt(order, discount_code = None, card = None, kitchen = False, save_to = None, lang = "en"):
    # make the receipt
    if kitchen == True:
        return kitchen_ticket(order)
    items = priced_items(order)
    subtotal = sum(line_price for item, quantity, line_price in items)
    discount = discount_for(subtotal, discount_code)
    lines = ["LEARN CAFE"]+item_lines(items)+total_lines(subtotal, discount)
    if card != None:
        lines = lines+stamp_lines(card)
    #print("DEBUG", lines)
    return "\n".join(lines)


def priced_items(order):
    items = []
    for item, quantity in order.items():
        try:
            items.append((item, quantity, PRICES[item]*quantity))
        except:
            continue   # skip it
    return items


def kitchen_ticket(order):
    lines = ['KITCHEN']
    for item, quantity, line_price in priced_items(order):
        # kitchen only needs food
        if item not in ["latte", "flat white", "tea", "hot chocolate"]:
            lines.append(str(quantity)+" x "+item)
    return "\n".join(lines)


def item_lines(items):
    lines = []
    for item, quantity, line_price in items:
        shown_price = CURRENCY+"%.2f" % (line_price/100)
        lines.append((item.capitalize()+' x'+str(quantity)).ljust(WIDTH-len(shown_price))+shown_price)
    return lines


def discount_for(subtotal, discount_code):
    # 10% off for students and staff
    if discount_code != None:
        if discount_code == "STUDENT":
            return subtotal*10//100
        else:
            if discount_code == "STAFF":
                return subtotal*25//100
            else:
                return 0
    else:
        return 0


def total_lines(subtotal, discount):
    lines = []
    shown_price = CURRENCY+"%.2f" % (subtotal/100)
    lines.append("Subtotal".ljust(WIDTH-len(shown_price))+shown_price)
    if discount > 0:
        shown_price = "-"+CURRENCY+"%.2f" % (discount/100)
        lines.append("Discount".ljust(WIDTH-len(shown_price))+shown_price)
    total = subtotal-discount
    shown_price = CURRENCY+"%.2f" % (total/100)
    lines.append('Total'.ljust(WIDTH-len(shown_price))+shown_price)
    # add VAT
    vat = total//6
    shown_price = CURRENCY+"%.2f" % (vat/100)
    lines.append("VAT included".ljust(WIDTH-len(shown_price))+shown_price)
    return lines


def stamp_lines(card):
    lines = []
    stamps = str(card.stamps)+" of 10"
    lines.append("Stamps".ljust(WIDTH-len(stamps))+stamps)
    if card.free_drinks > 0: lines.append("Free drinks: "+str(card.free_drinks))
    return lines

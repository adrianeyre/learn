import os, sys
from cafe.menu import PRICES
from cafe import loyalty

# Receipts
def make_receipt(order, discount_code = None, card_number = None, kitchen = False, width = 24, currency = '£', save_to = None, lang = "en"):
    # make the receipt
    lines = []
    subtotal = 0
    for item, quantity in order.items():
        try:
            line_price = PRICES[item]*quantity
        except:
            continue   # skip it
        if kitchen == True:
            # kitchen only needs food
            if item not in ["latte", "flat white", "tea", "hot chocolate"]:
                lines.append(str(quantity)+" x "+item)
            continue
        subtotal = subtotal+line_price
        shown_price = currency+"%.2f" % (line_price/100)
        lines.append((item.capitalize()+' x'+str(quantity)).ljust(width-len(shown_price))+shown_price)
    if kitchen == True:
        return "\n".join(['KITCHEN']+lines)
    # 10% off for students and staff
    if discount_code != None:
        if discount_code == "STUDENT":
            discount = subtotal*10//100
        else:
            if discount_code == "STAFF":
                discount = subtotal*25//100
            else:
                discount = 0
    else:
        discount = 0
    shown_price = currency+"%.2f" % (subtotal/100)
    lines.append("Subtotal".ljust(width-len(shown_price))+shown_price)
    if discount > 0:
        shown_price = "-"+currency+"%.2f" % (discount/100)
        lines.append("Discount".ljust(width-len(shown_price))+shown_price)
    total = subtotal-discount
    shown_price = currency+"%.2f" % (total/100)
    lines.append('Total'.ljust(width-len(shown_price))+shown_price)
    # add VAT
    vat = total//6
    shown_price = currency+"%.2f" % (vat/100)
    lines.append("VAT included".ljust(width-len(shown_price))+shown_price)
    if card_number != None:
        card = loyalty.find_card(card_number)
        loyalty.add_stamps(card, order)
        stamps = str(card.stamps)+" of 10"
        lines.append("Stamps".ljust(width-len(stamps))+stamps)
        if card.free_drinks > 0: lines.append("Free drinks: "+str(card.free_drinks))
    #print("DEBUG", lines)
    return "\n".join(["LEARN CAFE"]+lines)

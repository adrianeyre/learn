import os, sys
from cafe.menu import p
from cafe import loyalty

# Receipts
def calc(o, d = None, c = None, k = False, w = 24, cur = '£', save_to = None, lang = "en"):
    # make the receipt
    lst = []
    total = 0
    for x in o:
        try:
            tmp = p[x]*o[x]
        except:
            continue   # skip it
        if k == True:
            # kitchen only needs food
            if x not in ["latte", "flat white", "tea", "hot chocolate"]:
                lst.append(str(o[x])+" x "+x)
            continue
        total = total+tmp
        s = cur+"%.2f" % (tmp/100)
        lst.append((x.capitalize()+' x'+str(o[x])).ljust(w-len(s))+s)
    if k == True:
        return "\n".join(['KITCHEN']+lst)
    # 10% off for students and staff
    if d != None:
        if d == "STUDENT":
            amt = total*10//100
        else:
            if d == "STAFF":
                amt = total*25//100
            else:
                amt = 0
    else:
        amt = 0
    s = cur+"%.2f" % (total/100)
    lst.append("Subtotal".ljust(w-len(s))+s)
    if amt > 0:
        s = "-"+cur+"%.2f" % (amt/100)
        lst.append("Discount".ljust(w-len(s))+s)
    final = total-amt
    s = cur+"%.2f" % (final/100)
    lst.append('Total'.ljust(w-len(s))+s)
    # add VAT
    v = final//6
    s = cur+"%.2f" % (v/100)
    lst.append("VAT included".ljust(w-len(s))+s)
    if c != None:
        crd = loyalty.find(c)
        loyalty.stamp(crd, o)
        s = str(crd.s)+" of 10"
        lst.append("Stamps".ljust(w-len(s))+s)
        if crd.fd > 0: lst.append("Free drinks: "+str(crd.fd))
    #print("DEBUG", lst)
    return "\n".join(["LEARN CAFE"]+lst)

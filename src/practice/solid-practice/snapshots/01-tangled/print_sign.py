"""Prints the sign for the café window."""

OPENING_HOURS = {
    "Monday to Friday": "7:30am to 5pm",
    "Saturday": "9am to 4pm",
    "Sunday": "10am to 2pm",
}

print("Learn Café is open")
for days, hours in OPENING_HOURS.items():
    print(f"  {days}: {hours}")

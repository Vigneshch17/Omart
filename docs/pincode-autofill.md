# PIN-code autofill at checkout

The delivery form looks up the state and district after a customer enters a complete six-digit Indian PIN code. PIN appears before the city, district and state fields. City / town remains separate; a post office or district name is not used as a city guess.

The browser calls `GET /api/v1/checkout/pincode/:pincode` on the OMart server. The server requests the public postal lookup endpoint `https://api.postalpincode.in/pincode/:pincode`, using only the PIN code. Customer names, phone numbers and street addresses are not sent to this provider. A live lookup for `600001` was verified to return Chennai, Tamil Nadu during implementation.

Duplicate post offices are combined into district/state locations. If multiple districts remain, the customer can choose a location. State and district remain editable. Changing PIN clears previous location values; cancelled or stale responses cannot overwrite a newer PIN, and manual edits made while a request is in flight are preserved.

Lookup is debounced by 300 ms, has a six-second provider timeout, and shares concurrent requests for the same PIN. Successful results are cached for six hours in a bounded server cache. Unknown PINs, provider failures and rate limits display guidance and allow manual district/state entry. Failed lookups do not block checkout. The lookup does not establish delivery serviceability or calculate shipping charges.

District is stored with new delivery details and displayed to admins in both order interfaces. Older order clients and saved orders without a district remain compatible. Restart the existing OMart server and refresh the browser after installing the update.

eSIM Access API
Partner API
Deliver eSIM data plan packages via the eSIM Access HTTP API. Step by step overview. Explore via MCP.

Quick Start
Create an account at eSIM Access

Deposit funds for testing and refunding

Copy your AccessCode

Add your AccessCode below and run in your terminal or powershell to make your first API call

View More
bash
curl --location --request POST 'https://api.esimaccess.com/api/v1/open/balance/query' 
--header 'RT-AccessCode: YOUR_ACCCESS_CODE' 
--data ''
powershell
curl -Uri "https://api.esimaccess.com/api/v1/open/balance/query" `
     -Method POST `
     -Headers @{"RT-AccessCode"="YOUR_ACCESS_CODE"} `
     -Body ""
Version - V1
Version 1 - OCT 11, 2022 - Initial Release

Version 1.1 - JUN 6, 2023 - Updates:

Single Profile ordering changed to batch Profile ordering [via Order Profiles request]

Offline post-paying changed to online pre-paying [via Order Profiles request]

esim/list endpoint removed, status function found in esim/query

Cancel, Suspend, Unsuspend and Revoke functions added

Country filter added to Query All Data Packages

Webook for order status checking added

Version 1.2 - JUL 26, 2023 - Updates:

Added Top Up endpoint for adding data to existing eSIM profiles

Query available Top Up plans with iccid or packageCode

Price and amount optional when ordering a profile

Version 1.3 - DEC 12, 2023 - Updates:

Adds slug as an alias to package code

Adds additional package data like speed, network, and favorite

Version 1.4 Mar 12, 2024 - Updates:

Add SMS send to iccid ability

Adds ability to write webhooks

Version 1.5 July 28, 2024 - Updates:

Adds daypass plans with periodNum parameter in Order Profiles

Adds rate limit of 8 requests per second

Version 1.6 Dec 20, 2024 - Updates:

Adds fields supportTopUpType and ipExport
Update Mar 8, 2025

Adds additional webhook for low balance now at 25% and 10% remaining

Adds balance check endpoint with last updated date

Update Mar 19, 2025

Adds two new enpoints for balance check and current regions
Update May 28, 2025

Add new webhooks - SMDP_EVENT which give SM-DP+ server events
Update July 24, 2025

Top Up packages can be added after esim is created.
Update Dec 2, 2025

Adds datatype search fuppolicy result when viewing data packages.
Update Apr 1, 2026

Add support for Day Pass Plan top up
Update Aug 10, 2026

Add MCP server: https://mcp.esimaccess.com/
Environments and Endpoints
Sandbox:
There is no Sandbox environment. Cancel eSIM orders as needed in our live environment. Request funds for testing.

Production:
https://api.esimaccess.com

Image assets:

https://p.qrsim.net/

Authentication
Requst your API keys in your online account.

Standards
Time codes are presented in UTC. Country codes use Alpha-2 ISO. Data values are in Bytes.

Status
Server status tracked via postman monitors.

Rate Limit
8 API request per second are allowed.

Error Codes
View More
Code	Message
000001	Server error
000101	Request header (mandatory) is null
000102	Wrong request header format
000103	This https request method (get/post ) is not supported
000104	Request in invalid JSON format
000105	Request parameters (mandatory) are not contained
000106	Request parameter (mandatory) is null
000107	The length of the request parameter does not meet the requirement.
101001	The timestamp of the request has expired.
101002	This IP is in the blocklist.
101003	Request signature mismatch.
View More
200002	This operation is not allowed due to the order status.
200005	Package price error. Check price.
200006	Total order price amount is wrong. Check prices.
200007	Insufficient account balance
200008	Order parameters error, please contact customer service.
​​200009	Abnormal order status
​​200010	Profile is being downloaded for the order.
200011	Insufficient available Profiles for the package, please contact the customer service.
310201	The bundle.code does not exist.
310211	The data_plan_location.id does not exist.
310221	The currencyId does not exist.
310231	The carrierId does not exist.
310241	The packageCode does not exist.
310243	The package does not exist.
310251	The vendor does not exist.
310272	The orderNo does not exist.
310403	The ICCID does not exist in the order.
900001	The system is busy, please try again later.
AUTHORIZATION
API Key
Key
RT-AccessCode

Value
POST
Supported Regions
https://api.esimaccess.com/api/v1/open/location/list
Check our currently supported countries and plan codes.

Field	Type	Description	Example
code	String	Region code	ES NA-3
name	String	Region name	Spain North America
type	Integer	Region type: 1 for single-country, 2 for multi-country	1
subLocation	List	Sub-regions (exists only when type = 2)	
Each SubLocation object contains:

Field	Type	Description	Example
code	String	Region code	
name	String	Region name	
AUTHORIZATION
API Key
This request is using API Key from collectioneSIM Access API
Body
raw (json)
json
{}
Example Request
Current Country and Plan Codes
curl
curl --location 'https://api.esimaccess.com/api/v1/open/location/list' \
--data '{}'
200 OK
Example Response
Body
Headers (8)
View More
json
{
  "success": true,
  "errorCode": "0",
  "errorMsg": null,
  "obj": {
    "locationList": [
      {
        "code": "ES",
        "name": "Spain",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "HK",
        "name": "Hong Kong (China)",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MO",
        "name": "Macao (China)",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "TH",
        "name": "Thailand",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "NL",
        "name": "Netherlands",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "IL",
        "name": "Israel",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "TR",
        "name": "Turkey",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "JO",
        "name": "Jordan",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "KW",
        "name": "Kuwait",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "OM",
        "name": "Oman",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "QA",
        "name": "Qatar",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "AM",
        "name": "Armenia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "AE",
        "name": "United Arab Emirates",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "AZ",
        "name": "Azerbaijan",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "GE",
        "name": "Georgia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BH",
        "name": "Bahrain",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SA",
        "name": "Saudi Arabia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "AT",
        "name": "Austria",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BE",
        "name": "Belgium",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BG",
        "name": "Bulgaria",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "HR",
        "name": "Croatia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CY",
        "name": "Cyprus",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CZ",
        "name": "Czech Republic",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "DK",
        "name": "Denmark",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "EE",
        "name": "Estonia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "FI",
        "name": "Finland",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "FR",
        "name": "France",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "DE",
        "name": "Germany",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "GR",
        "name": "Greece",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "HU",
        "name": "Hungary",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "IS",
        "name": "Iceland",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "IE",
        "name": "Ireland",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "IT",
        "name": "Italy",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "LV",
        "name": "Latvia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "LT",
        "name": "Lithuania",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "LU",
        "name": "Luxembourg",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MT",
        "name": "Malta",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "PL",
        "name": "Poland",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "PT",
        "name": "Portugal",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "RO",
        "name": "Romania",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SK",
        "name": "Slovakia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SI",
        "name": "Slovenia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SE",
        "name": "Sweden",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CH",
        "name": "Switzerland",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "UA",
        "name": "Ukraine",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "GB",
        "name": "United Kingdom",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "AX",
        "name": "Aaland Islands",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "IM",
        "name": "Isle of Man",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "JE",
        "name": "Jersey",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "RU",
        "name": "Russia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "GG",
        "name": "Guernsey",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "LI",
        "name": "Liechtenstein",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "NO",
        "name": "Norway",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "RS",
        "name": "Serbia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "GI",
        "name": "Gibraltar",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "AU",
        "name": "Australia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MY",
        "name": "Malaysia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "NZ",
        "name": "New Zealand",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "PH",
        "name": "Philippines",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SG",
        "name": "Singapore",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "LK",
        "name": "Sri Lanka",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "VN",
        "name": "Vietnam",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CN",
        "name": "China mainland",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "ID",
        "name": "Indonesia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "IN",
        "name": "India",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "JP",
        "name": "Japan",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "KR",
        "name": "South Korea",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "YE",
        "name": "Yemen",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "AR",
        "name": "Argentina",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BO",
        "name": "Bolivia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BR",
        "name": "Brazil",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CL",
        "name": "Chile",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CO",
        "name": "Colombia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CR",
        "name": "Costa Rica",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "EC",
        "name": "Ecuador",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SV",
        "name": "El Salvador",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "GT",
        "name": "Guatemala",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "HN",
        "name": "Honduras",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "NI",
        "name": "Nicaragua",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "PA",
        "name": "Panama",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "PY",
        "name": "Paraguay",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "PE",
        "name": "Peru",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "PR",
        "name": "Puerto Rico",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "UY",
        "name": "Uruguay",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "RE",
        "name": "Reunion",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MG",
        "name": "Madagascar",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MW",
        "name": "Malawi",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BW",
        "name": "Botswana",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CF",
        "name": "Central African Republic",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "TD",
        "name": "Chad",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CG",
        "name": "Congo",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CI",
        "name": "Cote d'Ivoire",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "EG",
        "name": "Egypt",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "GA",
        "name": "Gabon",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "KE",
        "name": "Kenya",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "LR",
        "name": "Liberia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "ML",
        "name": "Mali",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MA",
        "name": "Morocco",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "NE",
        "name": "Niger",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "NG",
        "name": "Nigeria",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SN",
        "name": "Senegal",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SC",
        "name": "Seychelles",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "ZA",
        "name": "South Africa",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SD",
        "name": "Sudan",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "SZ",
        "name": "Swaziland",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "TZ",
        "name": "Tanzania",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "TN",
        "name": "Tunisia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "UG",
        "name": "Uganda",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "ZM",
        "name": "Zambia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "KH",
        "name": "Cambodia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "DZ",
        "name": "Algeria",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BD",
        "name": "Bangladesh",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CA",
        "name": "Canada",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MK",
        "name": "North Macedonia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MX",
        "name": "Mexico",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MZ",
        "name": "Mozambique",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "PK",
        "name": "Pakistan",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BF",
        "name": "Burkina Faso",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MD",
        "name": "Moldova",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MC",
        "name": "Monaco",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "AL",
        "name": "Albania",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "CM",
        "name": "Cameroon",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "UZ",
        "name": "Uzbekistan",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "NP",
        "name": "Nepal",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "XK",
        "name": "Kosovo",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MN",
        "name": "Mongolia",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BA",
        "name": "Bosnia and Herzegovina",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "ME",
        "name": "Montenegro",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "KZ",
        "name": "Kazakhstan",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "KG",
        "name": "Kyrgyzstan",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "DO",
        "name": "Dominican Republic",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "GP",
        "name": "Guadeloupe",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BN",
        "name": "Brunei Darussalam",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "BY",
        "name": "Belarus",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "US",
        "name": "United States",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "IQ",
        "name": "Iraq",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "GU",
        "name": "Guam",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "MU",
        "name": "Mauritius",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "TW",
        "name": "Taiwan (China)",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "JM",
        "name": "Jamaica",
        "type": 1,
        "subLocationList": null
      },
      {
        "code": "EU-42",
        "name": "Europe (40+ areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "IS",
            "name": "Iceland"
          },
          {
            "code": "IE",
            "name": "Ireland"
          },
          {
            "code": "IT",
            "name": "Italy"
          },
          {
            "code": "LV",
            "name": "Latvia"
          },
          {
            "code": "LT",
            "name": "Lithuania"
          },
          {
            "code": "LU",
            "name": "Luxembourg"
          },
          {
            "code": "MT",
            "name": "Malta"
          },
          {
            "code": "NL",
            "name": "Netherlands"
          },
          {
            "code": "PL",
            "name": "Poland"
          },
          {
            "code": "PT",
            "name": "Portugal"
          },
          {
            "code": "RO",
            "name": "Romania"
          },
          {
            "code": "SK",
            "name": "Slovakia"
          },
          {
            "code": "SI",
            "name": "Slovenia"
          },
          {
            "code": "ES",
            "name": "Spain"
          },
          {
            "code": "SE",
            "name": "Sweden"
          },
          {
            "code": "CH",
            "name": "Switzerland"
          },
          {
            "code": "UA",
            "name": "Ukraine"
          },
          {
            "code": "GB",
            "name": "United Kingdom"
          },
          {
            "code": "AX",
            "name": "Aaland Islands"
          },
          {
            "code": "IM",
            "name": "Isle of Man"
          },
          {
            "code": "JE",
            "name": "Jersey"
          },
          {
            "code": "RU",
            "name": "Russia"
          },
          {
            "code": "GG",
            "name": "Guernsey"
          },
          {
            "code": "LI",
            "name": "Liechtenstein"
          },
          {
            "code": "MK",
            "name": "North Macedonia"
          },
          {
            "code": "NO",
            "name": "Norway"
          },
          {
            "code": "RS",
            "name": "Serbia"
          },
          {
            "code": "GI",
            "name": "Gibraltar"
          },
          {
            "code": "AT",
            "name": "Austria"
          },
          {
            "code": "BE",
            "name": "Belgium"
          },
          {
            "code": "BG",
            "name": "Bulgaria"
          },
          {
            "code": "HR",
            "name": "Croatia"
          },
          {
            "code": "CY",
            "name": "Cyprus"
          },
          {
            "code": "CZ",
            "name": "Czech Republic"
          },
          {
            "code": "TR",
            "name": "Turkey"
          },
          {
            "code": "DK",
            "name": "Denmark"
          },
          {
            "code": "EE",
            "name": "Estonia"
          },
          {
            "code": "FI",
            "name": "Finland"
          },
          {
            "code": "FR",
            "name": "France"
          },
          {
            "code": "DE",
            "name": "Germany"
          },
          {
            "code": "GR",
            "name": "Greece"
          },
          {
            "code": "HU",
            "name": "Hungary"
          }
        ]
      },
      {
        "code": "SA-18",
        "name": "South America (15+ areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "AR",
            "name": "Argentina"
          },
          {
            "code": "BO",
            "name": "Bolivia"
          },
          {
            "code": "BR",
            "name": "Brazil"
          },
          {
            "code": "CL",
            "name": "Chile"
          },
          {
            "code": "CO",
            "name": "Colombia"
          },
          {
            "code": "CR",
            "name": "Costa Rica"
          },
          {
            "code": "EC",
            "name": "Ecuador"
          },
          {
            "code": "SV",
            "name": "El Salvador"
          },
          {
            "code": "MQ",
            "name": "French West Indies"
          },
          {
            "code": "GT",
            "name": "Guatemala"
          },
          {
            "code": "HN",
            "name": "Honduras"
          },
          {
            "code": "NI",
            "name": "Nicaragua"
          },
          {
            "code": "PA",
            "name": "Panama"
          },
          {
            "code": "PY",
            "name": "Paraguay"
          },
          {
            "code": "PE",
            "name": "Peru"
          },
          {
            "code": "PR",
            "name": "Puerto Rico"
          },
          {
            "code": "UY",
            "name": "Uruguay"
          }
        ]
      },
      {
        "code": "NA-3",
        "name": "North America (3 areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "US",
            "name": "United States"
          },
          {
            "code": "CA",
            "name": "Canada"
          },
          {
            "code": "MX",
            "name": "Mexico"
          }
        ]
      },
      {
        "code": "AF-29",
        "name": "Africa (25+ areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "BF",
            "name": "Burkina Faso"
          },
          {
            "code": "RE",
            "name": "Reunion"
          },
          {
            "code": "MG",
            "name": "Madagascar"
          },
          {
            "code": "MW",
            "name": "Malawi"
          },
          {
            "code": "BW",
            "name": "Botswana"
          },
          {
            "code": "CF",
            "name": "Central African Republic"
          },
          {
            "code": "TD",
            "name": "Chad"
          },
          {
            "code": "CG",
            "name": "Congo"
          },
          {
            "code": "CD",
            "name": "Democratic Republic of the Congo"
          },
          {
            "code": "CI",
            "name": "Cote d'Ivoire"
          },
          {
            "code": "EG",
            "name": "Egypt"
          },
          {
            "code": "GA",
            "name": "Gabon"
          },
          {
            "code": "GH",
            "name": "Ghana"
          },
          {
            "code": "GW",
            "name": "Guinea-Bissau"
          },
          {
            "code": "KE",
            "name": "Kenya"
          },
          {
            "code": "LR",
            "name": "Liberia"
          },
          {
            "code": "ML",
            "name": "Mali"
          },
          {
            "code": "MA",
            "name": "Morocco"
          },
          {
            "code": "NE",
            "name": "Niger"
          },
          {
            "code": "NG",
            "name": "Nigeria"
          },
          {
            "code": "SN",
            "name": "Senegal"
          },
          {
            "code": "SC",
            "name": "Seychelles"
          },
          {
            "code": "ZA",
            "name": "South Africa"
          },
          {
            "code": "SD",
            "name": "Sudan"
          },
          {
            "code": "SZ",
            "name": "Swaziland"
          },
          {
            "code": "TZ",
            "name": "Tanzania"
          },
          {
            "code": "TN",
            "name": "Tunisia"
          },
          {
            "code": "UG",
            "name": "Uganda"
          },
          {
            "code": "ZM",
            "name": "Zambia"
          }
        ]
      },
      {
        "code": "AS-31",
        "name": "Asia (30+ areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "GE",
            "name": "Georgia"
          },
          {
            "code": "NP",
            "name": "Nepal"
          },
          {
            "code": "BH",
            "name": "Bahrain"
          },
          {
            "code": "UZ",
            "name": "Uzbekistan"
          },
          {
            "code": "KZ",
            "name": "Kazakhstan"
          },
          {
            "code": "MN",
            "name": "Mongolia"
          },
          {
            "code": "AU",
            "name": "Australia"
          },
          {
            "code": "CN",
            "name": "China mainland"
          },
          {
            "code": "HK",
            "name": "Hong Kong (China)"
          },
          {
            "code": "TW",
            "name": "Taiwan (China)"
          },
          {
            "code": "MO",
            "name": "Macao (China)"
          },
          {
            "code": "MY",
            "name": "Malaysia"
          },
          {
            "code": "SG",
            "name": "Singapore"
          },
          {
            "code": "VN",
            "name": "Vietnam"
          },
          {
            "code": "ID",
            "name": "Indonesia"
          },
          {
            "code": "PH",
            "name": "Philippines"
          },
          {
            "code": "BN",
            "name": "Brunei Darussalam"
          },
          {
            "code": "KR",
            "name": "South Korea"
          },
          {
            "code": "IN",
            "name": "India"
          },
          {
            "code": "KH",
            "name": "Cambodia"
          },
          {
            "code": "PK",
            "name": "Pakistan"
          },
          {
            "code": "LK",
            "name": "Sri Lanka"
          },
          {
            "code": "JP",
            "name": "Japan"
          },
          {
            "code": "IL",
            "name": "Israel"
          },
          {
            "code": "JO",
            "name": "Jordan"
          },
          {
            "code": "KW",
            "name": "Kuwait"
          },
          {
            "code": "OM",
            "name": "Oman"
          },
          {
            "code": "BD",
            "name": "Bangladesh"
          },
          {
            "code": "QA",
            "name": "Qatar"
          },
          {
            "code": "GU",
            "name": "Guam"
          },
          {
            "code": "LA",
            "name": "Laos"
          }
        ]
      },
      {
        "code": "GL-144",
        "name": "Global (140+ areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "BT",
            "name": "Bhutan"
          },
          {
            "code": "FJ",
            "name": "Fiji"
          },
          {
            "code": "MV",
            "name": "Maldives"
          },
          {
            "code": "NR",
            "name": "Nauru"
          },
          {
            "code": "GB-NIR",
            "name": "North Ireland"
          },
          {
            "code": "TRNC",
            "name": "Northern Cyprus"
          },
          {
            "code": "PS",
            "name": "Palestine"
          },
          {
            "code": "PG",
            "name": "Papua New Guinea"
          },
          {
            "code": "CN",
            "name": "China mainland"
          },
          {
            "code": "SM",
            "name": "San Marino"
          },
          {
            "code": "HK",
            "name": "Hong Kong (China)"
          },
          {
            "code": "GB-SCT",
            "name": "Scotland"
          },
          {
            "code": "SB",
            "name": "Solomon Islands"
          },
          {
            "code": "TW",
            "name": "Taiwan (China)"
          },
          {
            "code": "MO",
            "name": "Macao (China)"
          },
          {
            "code": "SJ",
            "name": "Svalbard and Jan Mayen"
          },
          {
            "code": "TJ",
            "name": "Tajikistan"
          },
          {
            "code": "MY",
            "name": "Malaysia"
          },
          {
            "code": "TO",
            "name": "Tonga"
          },
          {
            "code": "SG",
            "name": "Singapore"
          },
          {
            "code": "VA",
            "name": "Vatican City"
          },
          {
            "code": "GB-WLS",
            "name": "Wales"
          },
          {
            "code": "VN",
            "name": "Vietnam"
          },
          {
            "code": "ID",
            "name": "Indonesia"
          },
          {
            "code": "WS-S",
            "name": "Western Samoa"
          },
          {
            "code": "PH",
            "name": "Philippines"
          },
          {
            "code": "ZW",
            "name": "Zimbabwe"
          },
          {
            "code": "KR",
            "name": "South Korea"
          },
          {
            "code": "IN",
            "name": "India"
          },
          {
            "code": "SA",
            "name": "Saudi Arabia"
          },
          {
            "code": "GB-ENG",
            "name": "England"
          },
          {
            "code": "KH",
            "name": "Cambodia"
          },
          {
            "code": "PK",
            "name": "Pakistan"
          },
          {
            "code": "LK",
            "name": "Sri Lanka"
          },
          {
            "code": "JP",
            "name": "Japan"
          },
          {
            "code": "AT",
            "name": "Austria"
          },
          {
            "code": "BE",
            "name": "Belgium"
          },
          {
            "code": "BG",
            "name": "Bulgaria"
          },
          {
            "code": "HR",
            "name": "Croatia"
          },
          {
            "code": "CY",
            "name": "Cyprus"
          },
          {
            "code": "CZ",
            "name": "Czech Republic"
          },
          {
            "code": "DK",
            "name": "Denmark"
          },
          {
            "code": "EE",
            "name": "Estonia"
          },
          {
            "code": "FI",
            "name": "Finland"
          },
          {
            "code": "FR",
            "name": "France"
          },
          {
            "code": "DE",
            "name": "Germany"
          },
          {
            "code": "GR",
            "name": "Greece"
          },
          {
            "code": "HU",
            "name": "Hungary"
          },
          {
            "code": "IS",
            "name": "Iceland"
          },
          {
            "code": "IE",
            "name": "Ireland"
          },
          {
            "code": "IT",
            "name": "Italy"
          },
          {
            "code": "LV",
            "name": "Latvia"
          },
          {
            "code": "LT",
            "name": "Lithuania"
          },
          {
            "code": "LU",
            "name": "Luxembourg"
          },
          {
            "code": "MT",
            "name": "Malta"
          },
          {
            "code": "NL",
            "name": "Netherlands"
          },
          {
            "code": "PL",
            "name": "Poland"
          },
          {
            "code": "PT",
            "name": "Portugal"
          },
          {
            "code": "RO",
            "name": "Romania"
          },
          {
            "code": "SK",
            "name": "Slovakia"
          },
          {
            "code": "SI",
            "name": "Slovenia"
          },
          {
            "code": "ES",
            "name": "Spain"
          },
          {
            "code": "SE",
            "name": "Sweden"
          },
          {
            "code": "CH",
            "name": "Switzerland"
          },
          {
            "code": "UA",
            "name": "Ukraine"
          },
          {
            "code": "GB",
            "name": "United Kingdom"
          },
          {
            "code": "AX",
            "name": "Aaland Islands"
          },
          {
            "code": "IM",
            "name": "Isle of Man"
          },
          {
            "code": "JE",
            "name": "Jersey"
          },
          {
            "code": "RU",
            "name": "Russia"
          },
          {
            "code": "GG",
            "name": "Guernsey"
          },
          {
            "code": "LI",
            "name": "Liechtenstein"
          },
          {
            "code": "NO",
            "name": "Norway"
          },
          {
            "code": "RS",
            "name": "Serbia"
          },
          {
            "code": "IL",
            "name": "Israel"
          },
          {
            "code": "TR",
            "name": "Turkey"
          },
          {
            "code": "JO",
            "name": "Jordan"
          },
          {
            "code": "KW",
            "name": "Kuwait"
          },
          {
            "code": "OM",
            "name": "Oman"
          },
          {
            "code": "QA",
            "name": "Qatar"
          },
          {
            "code": "AM",
            "name": "Armenia"
          },
          {
            "code": "AE",
            "name": "United Arab Emirates"
          },
          {
            "code": "AZ",
            "name": "Azerbaijan"
          },
          {
            "code": "GE",
            "name": "Georgia"
          },
          {
            "code": "YE",
            "name": "Yemen"
          },
          {
            "code": "BH",
            "name": "Bahrain"
          },
          {
            "code": "AU",
            "name": "Australia"
          },
          {
            "code": "NZ",
            "name": "New Zealand"
          },
          {
            "code": "BO",
            "name": "Bolivia"
          },
          {
            "code": "CL",
            "name": "Chile"
          },
          {
            "code": "CO",
            "name": "Colombia"
          },
          {
            "code": "CR",
            "name": "Costa Rica"
          },
          {
            "code": "EC",
            "name": "Ecuador"
          },
          {
            "code": "SV",
            "name": "El Salvador"
          },
          {
            "code": "GL",
            "name": "Greenland"
          },
          {
            "code": "GT",
            "name": "Guatemala"
          },
          {
            "code": "HN",
            "name": "Honduras"
          },
          {
            "code": "NI",
            "name": "Nicaragua"
          },
          {
            "code": "PA",
            "name": "Panama"
          },
          {
            "code": "PY",
            "name": "Paraguay"
          },
          {
            "code": "PE",
            "name": "Peru"
          },
          {
            "code": "PR",
            "name": "Puerto Rico"
          },
          {
            "code": "UY",
            "name": "Uruguay"
          },
          {
            "code": "RE",
            "name": "Reunion"
          },
          {
            "code": "MG",
            "name": "Madagascar"
          },
          {
            "code": "TD",
            "name": "Chad"
          },
          {
            "code": "CG",
            "name": "Congo"
          },
          {
            "code": "CD",
            "name": "Democratic Republic of the Congo"
          },
          {
            "code": "EG",
            "name": "Egypt"
          },
          {
            "code": "GA",
            "name": "Gabon"
          },
          {
            "code": "GH",
            "name": "Ghana"
          },
          {
            "code": "KE",
            "name": "Kenya"
          },
          {
            "code": "NG",
            "name": "Nigeria"
          },
          {
            "code": "SN",
            "name": "Senegal"
          },
          {
            "code": "SC",
            "name": "Seychelles"
          },
          {
            "code": "ZA",
            "name": "South Africa"
          },
          {
            "code": "SZ",
            "name": "Swaziland"
          },
          {
            "code": "TZ",
            "name": "Tanzania"
          },
          {
            "code": "TN",
            "name": "Tunisia"
          },
          {
            "code": "ZM",
            "name": "Zambia"
          },
          {
            "code": "CA",
            "name": "Canada"
          },
          {
            "code": "MX",
            "name": "Mexico"
          },
          {
            "code": "BD",
            "name": "Bangladesh"
          },
          {
            "code": "GU",
            "name": "Guam"
          },
          {
            "code": "LA",
            "name": "Laos"
          },
          {
            "code": "NP",
            "name": "Nepal"
          },
          {
            "code": "UZ",
            "name": "Uzbekistan"
          },
          {
            "code": "KZ",
            "name": "Kazakhstan"
          },
          {
            "code": "MN",
            "name": "Mongolia"
          },
          {
            "code": "KG",
            "name": "Kyrgyzstan"
          },
          {
            "code": "MD",
            "name": "Moldova"
          },
          {
            "code": "MC",
            "name": "Monaco"
          },
          {
            "code": "ME",
            "name": "Montenegro"
          },
          {
            "code": "AL",
            "name": "Albania"
          },
          {
            "code": "BY",
            "name": "Belarus"
          },
          {
            "code": "BA",
            "name": "Bosnia and Herzegovina"
          },
          {
            "code": "BN",
            "name": "Brunei Darussalam"
          },
          {
            "code": "DO",
            "name": "Dominican Republic"
          },
          {
            "code": "MK",
            "name": "North Macedonia"
          },
          {
            "code": "IR",
            "name": "Iran"
          },
          {
            "code": "FO",
            "name": "Faroe Islands"
          },
          {
            "code": "MU",
            "name": "Mauritius"
          },
          {
            "code": "AF",
            "name": "Afghanistan"
          },
          {
            "code": "VG",
            "name": "Virgin Islands- British"
          }
        ]
      },
      {
        "code": "GL-139",
        "name": "Global (130+ areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "CN",
            "name": "China mainland"
          },
          {
            "code": "HK",
            "name": "Hong Kong (China)"
          },
          {
            "code": "TW",
            "name": "Taiwan (China)"
          },
          {
            "code": "MO",
            "name": "Macao (China)"
          },
          {
            "code": "TH",
            "name": "Thailand"
          },
          {
            "code": "MY",
            "name": "Malaysia"
          },
          {
            "code": "SG",
            "name": "Singapore"
          },
          {
            "code": "VN",
            "name": "Vietnam"
          },
          {
            "code": "ID",
            "name": "Indonesia"
          },
          {
            "code": "PH",
            "name": "Philippines"
          },
          {
            "code": "KR",
            "name": "South Korea"
          },
          {
            "code": "IN",
            "name": "India"
          },
          {
            "code": "SA",
            "name": "Saudi Arabia"
          },
          {
            "code": "KH",
            "name": "Cambodia"
          },
          {
            "code": "PK",
            "name": "Pakistan"
          },
          {
            "code": "LK",
            "name": "Sri Lanka"
          },
          {
            "code": "JP",
            "name": "Japan"
          },
          {
            "code": "AT",
            "name": "Austria"
          },
          {
            "code": "BE",
            "name": "Belgium"
          },
          {
            "code": "BG",
            "name": "Bulgaria"
          },
          {
            "code": "HR",
            "name": "Croatia"
          },
          {
            "code": "CY",
            "name": "Cyprus"
          },
          {
            "code": "CZ",
            "name": "Czech Republic"
          },
          {
            "code": "DK",
            "name": "Denmark"
          },
          {
            "code": "EE",
            "name": "Estonia"
          },
          {
            "code": "FI",
            "name": "Finland"
          },
          {
            "code": "FR",
            "name": "France"
          },
          {
            "code": "DE",
            "name": "Germany"
          },
          {
            "code": "GR",
            "name": "Greece"
          },
          {
            "code": "HU",
            "name": "Hungary"
          },
          {
            "code": "IS",
            "name": "Iceland"
          },
          {
            "code": "IE",
            "name": "Ireland"
          },
          {
            "code": "IT",
            "name": "Italy"
          },
          {
            "code": "LV",
            "name": "Latvia"
          },
          {
            "code": "LT",
            "name": "Lithuania"
          },
          {
            "code": "LU",
            "name": "Luxembourg"
          },
          {
            "code": "MT",
            "name": "Malta"
          },
          {
            "code": "NL",
            "name": "Netherlands"
          },
          {
            "code": "PL",
            "name": "Poland"
          },
          {
            "code": "PT",
            "name": "Portugal"
          },
          {
            "code": "RO",
            "name": "Romania"
          },
          {
            "code": "SK",
            "name": "Slovakia"
          },
          {
            "code": "SI",
            "name": "Slovenia"
          },
          {
            "code": "ES",
            "name": "Spain"
          },
          {
            "code": "SE",
            "name": "Sweden"
          },
          {
            "code": "CH",
            "name": "Switzerland"
          },
          {
            "code": "UA",
            "name": "Ukraine"
          },
          {
            "code": "GB",
            "name": "United Kingdom"
          },
          {
            "code": "AX",
            "name": "Aaland Islands"
          },
          {
            "code": "IM",
            "name": "Isle of Man"
          },
          {
            "code": "JE",
            "name": "Jersey"
          },
          {
            "code": "RU",
            "name": "Russia"
          },
          {
            "code": "GG",
            "name": "Guernsey"
          },
          {
            "code": "LI",
            "name": "Liechtenstein"
          },
          {
            "code": "NO",
            "name": "Norway"
          },
          {
            "code": "RS",
            "name": "Serbia"
          },
          {
            "code": "GI",
            "name": "Gibraltar"
          },
          {
            "code": "IL",
            "name": "Israel"
          },
          {
            "code": "TR",
            "name": "Turkey"
          },
          {
            "code": "JO",
            "name": "Jordan"
          },
          {
            "code": "KW",
            "name": "Kuwait"
          },
          {
            "code": "OM",
            "name": "Oman"
          },
          {
            "code": "QA",
            "name": "Qatar"
          },
          {
            "code": "AM",
            "name": "Armenia"
          },
          {
            "code": "AE",
            "name": "United Arab Emirates"
          },
          {
            "code": "AZ",
            "name": "Azerbaijan"
          },
          {
            "code": "GE",
            "name": "Georgia"
          },
          {
            "code": "YE",
            "name": "Yemen"
          },
          {
            "code": "BH",
            "name": "Bahrain"
          },
          {
            "code": "US",
            "name": "United States"
          },
          {
            "code": "AU",
            "name": "Australia"
          },
          {
            "code": "NZ",
            "name": "New Zealand"
          },
          {
            "code": "AR",
            "name": "Argentina"
          },
          {
            "code": "BO",
            "name": "Bolivia"
          },
          {
            "code": "BR",
            "name": "Brazil"
          },
          {
            "code": "CL",
            "name": "Chile"
          },
          {
            "code": "CO",
            "name": "Colombia"
          },
          {
            "code": "CR",
            "name": "Costa Rica"
          },
          {
            "code": "EC",
            "name": "Ecuador"
          },
          {
            "code": "SV",
            "name": "El Salvador"
          },
          {
            "code": "MQ",
            "name": "French West Indies"
          },
          {
            "code": "GL",
            "name": "Greenland"
          },
          {
            "code": "GT",
            "name": "Guatemala"
          },
          {
            "code": "HN",
            "name": "Honduras"
          },
          {
            "code": "NI",
            "name": "Nicaragua"
          },
          {
            "code": "PA",
            "name": "Panama"
          },
          {
            "code": "PY",
            "name": "Paraguay"
          },
          {
            "code": "PE",
            "name": "Peru"
          },
          {
            "code": "PR",
            "name": "Puerto Rico"
          },
          {
            "code": "UY",
            "name": "Uruguay"
          },
          {
            "code": "RE",
            "name": "Reunion"
          },
          {
            "code": "MG",
            "name": "Madagascar"
          },
          {
            "code": "MW",
            "name": "Malawi"
          },
          {
            "code": "BW",
            "name": "Botswana"
          },
          {
            "code": "TD",
            "name": "Chad"
          },
          {
            "code": "CG",
            "name": "Congo"
          },
          {
            "code": "CD",
            "name": "Democratic Republic of the Congo"
          },
          {
            "code": "CI",
            "name": "Cote d'Ivoire"
          },
          {
            "code": "EG",
            "name": "Egypt"
          },
          {
            "code": "GA",
            "name": "Gabon"
          },
          {
            "code": "GH",
            "name": "Ghana"
          },
          {
            "code": "GW",
            "name": "Guinea-Bissau"
          },
          {
            "code": "KE",
            "name": "Kenya"
          },
          {
            "code": "LR",
            "name": "Liberia"
          },
          {
            "code": "ML",
            "name": "Mali"
          },
          {
            "code": "MA",
            "name": "Morocco"
          },
          {
            "code": "NE",
            "name": "Niger"
          },
          {
            "code": "NG",
            "name": "Nigeria"
          },
          {
            "code": "SN",
            "name": "Senegal"
          },
          {
            "code": "SC",
            "name": "Seychelles"
          },
          {
            "code": "ZA",
            "name": "South Africa"
          },
          {
            "code": "SD",
            "name": "Sudan"
          },
          {
            "code": "SZ",
            "name": "Swaziland"
          },
          {
            "code": "TZ",
            "name": "Tanzania"
          },
          {
            "code": "TN",
            "name": "Tunisia"
          },
          {
            "code": "UG",
            "name": "Uganda"
          },
          {
            "code": "ZM",
            "name": "Zambia"
          },
          {
            "code": "CA",
            "name": "Canada"
          },
          {
            "code": "MX",
            "name": "Mexico"
          },
          {
            "code": "BD",
            "name": "Bangladesh"
          },
          {
            "code": "UZ",
            "name": "Uzbekistan"
          },
          {
            "code": "KZ",
            "name": "Kazakhstan"
          },
          {
            "code": "KG",
            "name": "Kyrgyzstan"
          },
          {
            "code": "XK",
            "name": "Kosovo"
          },
          {
            "code": "MD",
            "name": "Moldova"
          },
          {
            "code": "MC",
            "name": "Monaco"
          },
          {
            "code": "ME",
            "name": "Montenegro"
          },
          {
            "code": "WS",
            "name": "Samoa"
          },
          {
            "code": "AL",
            "name": "Albania"
          },
          {
            "code": "BY",
            "name": "Belarus"
          },
          {
            "code": "BA",
            "name": "Bosnia and Herzegovina"
          },
          {
            "code": "DZ",
            "name": "Algeria"
          },
          {
            "code": "CM",
            "name": "Cameroon"
          },
          {
            "code": "KI",
            "name": "Kiribati"
          },
          {
            "code": "BN",
            "name": "Brunei Darussalam"
          },
          {
            "code": "BF",
            "name": "Burkina Faso"
          },
          {
            "code": "MK",
            "name": "North Macedonia"
          }
        ]
      },
      {
        "code": "ME-13",
        "name": "Middle East",
        "type": 2,
        "subLocationList": [
          {
            "code": "BH",
            "name": "Bahrain"
          },
          {
            "code": "SA",
            "name": "Saudi Arabia"
          },
          {
            "code": "IL",
            "name": "Israel"
          },
          {
            "code": "TR",
            "name": "Turkey"
          },
          {
            "code": "JO",
            "name": "Jordan"
          },
          {
            "code": "KW",
            "name": "Kuwait"
          },
          {
            "code": "OM",
            "name": "Oman"
          },
          {
            "code": "QA",
            "name": "Qatar"
          },
          {
            "code": "AM",
            "name": "Armenia"
          },
          {
            "code": "AE",
            "name": "United Arab Emirates"
          },
          {
            "code": "AZ",
            "name": "Azerbaijan"
          }
        ]
      },
      {
        "code": "CN-3",
        "name": "China (mainland HK Macao)",
        "type": 2,
        "subLocationList": [
          {
            "code": "CN",
            "name": "China mainland"
          },
          {
            "code": "HK",
            "name": "Hong Kong (China)"
          },
          {
            "code": "MO",
            "name": "Macao (China)"
          }
        ]
      },
      {
        "code": "AS-7",
        "name": "Asia (7 areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "VN",
            "name": "Vietnam"
          },
          {
            "code": "ID",
            "name": "Indonesia"
          },
          {
            "code": "PH",
            "name": "Philippines"
          },
          {
            "code": "KH",
            "name": "Cambodia"
          },
          {
            "code": "TH",
            "name": "Thailand"
          },
          {
            "code": "MY",
            "name": "Malaysia"
          },
          {
            "code": "SG",
            "name": "Singapore"
          }
        ]
      },
      {
        "code": "AS-20",
        "name": "Asia (20 areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "AU",
            "name": "Australia"
          },
          {
            "code": "NZ",
            "name": "New Zealand"
          },
          {
            "code": "CN",
            "name": "China mainland"
          },
          {
            "code": "HK",
            "name": "Hong Kong (China)"
          },
          {
            "code": "MO",
            "name": "Macao (China)"
          },
          {
            "code": "TH",
            "name": "Thailand"
          },
          {
            "code": "MY",
            "name": "Malaysia"
          },
          {
            "code": "SG",
            "name": "Singapore"
          },
          {
            "code": "VN",
            "name": "Vietnam"
          },
          {
            "code": "ID",
            "name": "Indonesia"
          },
          {
            "code": "PH",
            "name": "Philippines"
          },
          {
            "code": "KR",
            "name": "South Korea"
          },
          {
            "code": "IN",
            "name": "India"
          },
          {
            "code": "SA",
            "name": "Saudi Arabia"
          },
          {
            "code": "KH",
            "name": "Cambodia"
          },
          {
            "code": "PK",
            "name": "Pakistan"
          },
          {
            "code": "IL",
            "name": "Israel"
          },
          {
            "code": "LK",
            "name": "Sri Lanka"
          },
          {
            "code": "JP",
            "name": "Japan"
          },
          {
            "code": "KW",
            "name": "Kuwait"
          }
        ]
      },
      {
        "code": "SGMYTH-3",
        "name": "Singapore & Malaysia & Thailand",
        "type": 2,
        "subLocationList": [
          {
            "code": "TH",
            "name": "Thailand"
          },
          {
            "code": "MY",
            "name": "Malaysia"
          },
          {
            "code": "SG",
            "name": "Singapore"
          }
        ]
      },
      {
        "code": "EU-30",
        "name": "Europe (30+ areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "IS",
            "name": "Iceland"
          },
          {
            "code": "IE",
            "name": "Ireland"
          },
          {
            "code": "IT",
            "name": "Italy"
          },
          {
            "code": "LV",
            "name": "Latvia"
          },
          {
            "code": "LT",
            "name": "Lithuania"
          },
          {
            "code": "LU",
            "name": "Luxembourg"
          },
          {
            "code": "MT",
            "name": "Malta"
          },
          {
            "code": "NL",
            "name": "Netherlands"
          },
          {
            "code": "PL",
            "name": "Poland"
          },
          {
            "code": "PT",
            "name": "Portugal"
          },
          {
            "code": "RO",
            "name": "Romania"
          },
          {
            "code": "SK",
            "name": "Slovakia"
          },
          {
            "code": "SI",
            "name": "Slovenia"
          },
          {
            "code": "ES",
            "name": "Spain"
          },
          {
            "code": "SE",
            "name": "Sweden"
          },
          {
            "code": "CH",
            "name": "Switzerland"
          },
          {
            "code": "UA",
            "name": "Ukraine"
          },
          {
            "code": "GB",
            "name": "United Kingdom"
          },
          {
            "code": "LI",
            "name": "Liechtenstein"
          },
          {
            "code": "NO",
            "name": "Norway"
          },
          {
            "code": "AT",
            "name": "Austria"
          },
          {
            "code": "BE",
            "name": "Belgium"
          },
          {
            "code": "BG",
            "name": "Bulgaria"
          },
          {
            "code": "HR",
            "name": "Croatia"
          },
          {
            "code": "CY",
            "name": "Cyprus"
          },
          {
            "code": "CZ",
            "name": "Czech Republic"
          },
          {
            "code": "TR",
            "name": "Turkey"
          },
          {
            "code": "DK",
            "name": "Denmark"
          },
          {
            "code": "EE",
            "name": "Estonia"
          },
          {
            "code": "FI",
            "name": "Finland"
          },
          {
            "code": "FR",
            "name": "France"
          },
          {
            "code": "DE",
            "name": "Germany"
          },
          {
            "code": "GR",
            "name": "Greece"
          },
          {
            "code": "HU",
            "name": "Hungary"
          }
        ]
      },
      {
        "code": "GL-120",
        "name": "Global (120+ areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "CN",
            "name": "China mainland"
          },
          {
            "code": "HK",
            "name": "Hong Kong (China)"
          },
          {
            "code": "TW",
            "name": "Taiwan (China)"
          },
          {
            "code": "MO",
            "name": "Macao (China)"
          },
          {
            "code": "TH",
            "name": "Thailand"
          },
          {
            "code": "MY",
            "name": "Malaysia"
          },
          {
            "code": "SG",
            "name": "Singapore"
          },
          {
            "code": "ID",
            "name": "Indonesia"
          },
          {
            "code": "PH",
            "name": "Philippines"
          },
          {
            "code": "KR",
            "name": "South Korea"
          },
          {
            "code": "IN",
            "name": "India"
          },
          {
            "code": "SA",
            "name": "Saudi Arabia"
          },
          {
            "code": "PK",
            "name": "Pakistan"
          },
          {
            "code": "LK",
            "name": "Sri Lanka"
          },
          {
            "code": "JP",
            "name": "Japan"
          },
          {
            "code": "AT",
            "name": "Austria"
          },
          {
            "code": "BE",
            "name": "Belgium"
          },
          {
            "code": "BG",
            "name": "Bulgaria"
          },
          {
            "code": "HR",
            "name": "Croatia"
          },
          {
            "code": "CY",
            "name": "Cyprus"
          },
          {
            "code": "CZ",
            "name": "Czech Republic"
          },
          {
            "code": "DK",
            "name": "Denmark"
          },
          {
            "code": "EE",
            "name": "Estonia"
          },
          {
            "code": "FI",
            "name": "Finland"
          },
          {
            "code": "FR",
            "name": "France"
          },
          {
            "code": "DE",
            "name": "Germany"
          },
          {
            "code": "GR",
            "name": "Greece"
          },
          {
            "code": "HU",
            "name": "Hungary"
          },
          {
            "code": "IS",
            "name": "Iceland"
          },
          {
            "code": "IE",
            "name": "Ireland"
          },
          {
            "code": "IT",
            "name": "Italy"
          },
          {
            "code": "LV",
            "name": "Latvia"
          },
          {
            "code": "LT",
            "name": "Lithuania"
          },
          {
            "code": "LU",
            "name": "Luxembourg"
          },
          {
            "code": "MT",
            "name": "Malta"
          },
          {
            "code": "NL",
            "name": "Netherlands"
          },
          {
            "code": "PL",
            "name": "Poland"
          },
          {
            "code": "PT",
            "name": "Portugal"
          },
          {
            "code": "RO",
            "name": "Romania"
          },
          {
            "code": "SK",
            "name": "Slovakia"
          },
          {
            "code": "SI",
            "name": "Slovenia"
          },
          {
            "code": "ES",
            "name": "Spain"
          },
          {
            "code": "SE",
            "name": "Sweden"
          },
          {
            "code": "CH",
            "name": "Switzerland"
          },
          {
            "code": "UA",
            "name": "Ukraine"
          },
          {
            "code": "GB",
            "name": "United Kingdom"
          },
          {
            "code": "RU",
            "name": "Russia"
          },
          {
            "code": "LI",
            "name": "Liechtenstein"
          },
          {
            "code": "NO",
            "name": "Norway"
          },
          {
            "code": "RS",
            "name": "Serbia"
          },
          {
            "code": "GI",
            "name": "Gibraltar"
          },
          {
            "code": "IL",
            "name": "Israel"
          },
          {
            "code": "TR",
            "name": "Turkey"
          },
          {
            "code": "JO",
            "name": "Jordan"
          },
          {
            "code": "KW",
            "name": "Kuwait"
          },
          {
            "code": "OM",
            "name": "Oman"
          },
          {
            "code": "QA",
            "name": "Qatar"
          },
          {
            "code": "AM",
            "name": "Armenia"
          },
          {
            "code": "AE",
            "name": "United Arab Emirates"
          },
          {
            "code": "AZ",
            "name": "Azerbaijan"
          },
          {
            "code": "US",
            "name": "United States"
          },
          {
            "code": "AU",
            "name": "Australia"
          },
          {
            "code": "NZ",
            "name": "New Zealand"
          },
          {
            "code": "AR",
            "name": "Argentina"
          },
          {
            "code": "BO",
            "name": "Bolivia"
          },
          {
            "code": "BR",
            "name": "Brazil"
          },
          {
            "code": "CL",
            "name": "Chile"
          },
          {
            "code": "CO",
            "name": "Colombia"
          },
          {
            "code": "CR",
            "name": "Costa Rica"
          },
          {
            "code": "EC",
            "name": "Ecuador"
          },
          {
            "code": "SV",
            "name": "El Salvador"
          },
          {
            "code": "GT",
            "name": "Guatemala"
          },
          {
            "code": "HN",
            "name": "Honduras"
          },
          {
            "code": "NI",
            "name": "Nicaragua"
          },
          {
            "code": "PA",
            "name": "Panama"
          },
          {
            "code": "PY",
            "name": "Paraguay"
          },
          {
            "code": "PE",
            "name": "Peru"
          },
          {
            "code": "PR",
            "name": "Puerto Rico"
          },
          {
            "code": "UY",
            "name": "Uruguay"
          },
          {
            "code": "MG",
            "name": "Madagascar"
          },
          {
            "code": "MW",
            "name": "Malawi"
          },
          {
            "code": "BW",
            "name": "Botswana"
          },
          {
            "code": "CF",
            "name": "Central African Republic"
          },
          {
            "code": "TD",
            "name": "Chad"
          },
          {
            "code": "CG",
            "name": "Congo"
          },
          {
            "code": "CD",
            "name": "Democratic Republic of the Congo"
          },
          {
            "code": "CI",
            "name": "Cote d'Ivoire"
          },
          {
            "code": "EG",
            "name": "Egypt"
          },
          {
            "code": "GA",
            "name": "Gabon"
          },
          {
            "code": "GH",
            "name": "Ghana"
          },
          {
            "code": "GW",
            "name": "Guinea-Bissau"
          },
          {
            "code": "KE",
            "name": "Kenya"
          },
          {
            "code": "LR",
            "name": "Liberia"
          },
          {
            "code": "ML",
            "name": "Mali"
          },
          {
            "code": "MA",
            "name": "Morocco"
          },
          {
            "code": "NE",
            "name": "Niger"
          },
          {
            "code": "NG",
            "name": "Nigeria"
          },
          {
            "code": "SN",
            "name": "Senegal"
          },
          {
            "code": "SC",
            "name": "Seychelles"
          },
          {
            "code": "ZA",
            "name": "South Africa"
          },
          {
            "code": "SZ",
            "name": "Swaziland"
          },
          {
            "code": "TZ",
            "name": "Tanzania"
          },
          {
            "code": "TN",
            "name": "Tunisia"
          },
          {
            "code": "UG",
            "name": "Uganda"
          },
          {
            "code": "ZM",
            "name": "Zambia"
          },
          {
            "code": "CA",
            "name": "Canada"
          },
          {
            "code": "MX",
            "name": "Mexico"
          },
          {
            "code": "GU",
            "name": "Guam"
          },
          {
            "code": "UZ",
            "name": "Uzbekistan"
          },
          {
            "code": "KZ",
            "name": "Kazakhstan"
          },
          {
            "code": "KG",
            "name": "Kyrgyzstan"
          },
          {
            "code": "XK",
            "name": "Kosovo"
          },
          {
            "code": "MD",
            "name": "Moldova"
          },
          {
            "code": "MC",
            "name": "Monaco"
          },
          {
            "code": "ME",
            "name": "Montenegro"
          },
          {
            "code": "AL",
            "name": "Albania"
          },
          {
            "code": "BA",
            "name": "Bosnia and Herzegovina"
          },
          {
            "code": "CM",
            "name": "Cameroon"
          },
          {
            "code": "MK",
            "name": "North Macedonia"
          },
          {
            "code": "MU",
            "name": "Mauritius"
          }
        ]
      },
      {
        "code": "AS-12",
        "name": "Asia (12 areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "VN",
            "name": "Vietnam"
          },
          {
            "code": "ID",
            "name": "Indonesia"
          },
          {
            "code": "KR",
            "name": "South Korea"
          },
          {
            "code": "KH",
            "name": "Cambodia"
          },
          {
            "code": "CN",
            "name": "China mainland"
          },
          {
            "code": "JP",
            "name": "Japan"
          },
          {
            "code": "HK",
            "name": "Hong Kong (China)"
          },
          {
            "code": "TW",
            "name": "Taiwan (China)"
          },
          {
            "code": "MO",
            "name": "Macao (China)"
          },
          {
            "code": "TH",
            "name": "Thailand"
          },
          {
            "code": "MY",
            "name": "Malaysia"
          },
          {
            "code": "SG",
            "name": "Singapore"
          }
        ]
      },
      {
        "code": "AS-5",
        "name": "Central Asia",
        "type": 2,
        "subLocationList": [
          {
            "code": "UZ",
            "name": "Uzbekistan"
          },
          {
            "code": "KZ",
            "name": "Kazakhstan"
          },
          {
            "code": "KG",
            "name": "Kyrgyzstan"
          },
          {
            "code": "PK",
            "name": "Pakistan"
          },
          {
            "code": "LK",
            "name": "Sri Lanka"
          }
        ]
      },
      {
        "code": "ME-6",
        "name": "Gulf Region",
        "type": 2,
        "subLocationList": [
          {
            "code": "BH",
            "name": "Bahrain"
          },
          {
            "code": "SA",
            "name": "Saudi Arabia"
          },
          {
            "code": "KW",
            "name": "Kuwait"
          },
          {
            "code": "QA",
            "name": "Qatar"
          },
          {
            "code": "IQ",
            "name": "Iraq"
          },
          {
            "code": "AE",
            "name": "United Arab Emirates"
          }
        ]
      },
      {
        "code": "CB-25",
        "name": "Caribbean (20+ areas)",
        "type": 2,
        "subLocationList": [
          {
            "code": "AR",
            "name": "Argentina"
          },
          {
            "code": "BO",
            "name": "Bolivia"
          },
          {
            "code": "BR",
            "name": "Brazil"
          },
          {
            "code": "CO",
            "name": "Colombia"
          },
          {
            "code": "DO",
            "name": "Dominican Republic"
          },
          {
            "code": "PY",
            "name": "Paraguay"
          },
          {
            "code": "GP",
            "name": "Guadeloupe"
          },
          {
            "code": "PE",
            "name": "Peru"
          },
          {
            "code": "PR",
            "name": "Puerto Rico"
          },
          {
            "code": "UY",
            "name": "Uruguay"
          },
          {
            "code": "AI",
            "name": "Anguilla"
          },
          {
            "code": "AG",
            "name": "Antigua and Barbuda"
          },
          {
            "code": "BB",
            "name": "Barbados"
          },
          {
            "code": "GD",
            "name": "Grenada"
          },
          {
            "code": "MS",
            "name": "Montserrat"
          },
          {
            "code": "KN",
            "name": "Saint Kitts and Nevis"
          },
          {
            "code": "AN",
            "name": "Netherlands Antilles"
          },
          {
            "code": "LC",
            "name": "Saint Lucia"
          },
          {
            "code": "GF",
            "name": "French Guiana"
          },
          {
            "code": "VC",
            "name": "Saint Vincent and the Grenadines"
          },
          {
            "code": "DM",
            "name": "Dominica"
          },
          {
            "code": "TC",
            "name": "Turks and Caicos Islands"
          },
          {
            "code": "VG",
            "name": "Virgin Islands- British"
          },
          {
            "code": "JM",
            "name": "Jamaica"
          },
          {
            "code": "KY",
            "name": "Cayman Islands"
          }
        ]
      },
      {
        "code": "CNJPKR-3",
        "name": "China mainland & Japan & South Korea ",
        "type": 2,
        "subLocationList": [
          {
            "code": "KR",
            "name": "South Korea"
          },
          {
            "code": "CN",
            "name": "China mainland"
          },
          {
            "code": "JP",
            "name": "Japan"
          }
        ]
      }
    ]
  }
}
POST
Plan Price Request
https://api.esimaccess.com/api/v1/open/discountRule/list
Query the pricing rules for Day Pass packages tier pricing. Use this endpoing to compute the discounted pice of a mult-day plan. The field, discountRuleCode, is now found in the Get All Data Package response, with the rule code name.

AUTHORIZATION
API Key
This request is using API Key from collectioneSIM Access API
Body
raw (json)
json
{
  "discountRuleCode": "UNLIMITED_PLAN_DISC"
}
Example Request
Plan Price Request
curl
curl --location 'https://api.esimaccess.com/api/v1/open/discountRule/list' \
--data '{
  "discountRuleCode": "UNLIMITED_PLAN_DISC"  // Discount rule name
}'
200 OK
Example Response
Body
Headers (8)
View More
{
  "errorCode": null,
  "errorMsg": null,
  "success": true,
  "obj": {
    "list": [
      {
        "discountRuleCode": "UNLIMITED_PLAN_DISC",
        "rewardType": 20,
        "periodRuleList": [
          {
            "minDays": 1,
            "maxDays": 4,
            "payRatio": 0.96,
            "discountAmount": null
          },
          {
            "minDays": 10,
            "maxDays": 19,
            "payRatio": 0.89,
            "discountAmount": null
          },
          {
            "minDays": 20,
            "maxDays": 29,
            "payRatio": 0.85,
            "discountAmount": null
          },
          {
            "minDays": 30,
            "maxDays": 365,
            "payRatio": 0.82,
            "discountAmount": null
          },
          {
            "minDays": 5,
            "maxDays": 9,
            "payRatio": 0.92,
            "discountAmount": null
          }
        ],
        "validPeriod": {
          "startTime": "2024-12-27T00:00:00+0000",
          "endTime": "2124-12-27T00:00:00+0000"
        }
      }
    ]
  }
}
Webhooks
Endpoint Setup
Adding your webhook the first time will trigger a test webhook send. If you have a correctly working endpoint, you will receive an CHECK_HEALTH event. If our test send fails, your endpoint cannot be saved. To check a valid endpoint try https://webhook.site/

Set your webhook URL to receive POST requests. The notifications contain a notifyType field indicating the event category and a content object with specific details.

Envelope Structure
Every notification has these top-level fields:

json
{
  "notifyType": "ORDER_STATUS",
  "notifyId": "447602ac1e5c4bb4980f786b0c2934d6",
  "eventGenerateTime": "2026-04-22T17:16:34Z",
  "content": { ... }
}
Field	Type	Description
notifyType	string	Event type (see sections below)
notifyId	string	Unique event ID for deduplication
eventGenerateTime	string (ISO 8601)	When the event was generated upstream
content	object	Event-specific payload (varies by notifyType)
Deduplication: Use notifyId to detect and ignore duplicate deliveries.

Event Types
Six notifyType values exist, listed from most to least common:

notifyType	Frequency	Purpose
SMDP_EVENT	Very high	Low-level SM-DP+ profile state transitions
ESIM_STATUS	High	eSIM lifecycle status changes
ORDER_STATUS	Medium	Order fulfillment state changes
DATA_USAGE	Medium	Data consumption threshold alerts
VALIDITY_USAGE	Medium	Validity period expiry warnings
CHECK_HEALTH	Rare	Connectivity check on initial webhook setup
ORDER_STATUS
Fired when an order reaches a new fulfillment state. This is the primary signal that an eSIM has been provisioned and is ready for retrieval.

Content Fields
Field	Type	Description
orderNo	string	Provider order number (e.g. B26042217160011)
orderStatus	string	Fulfillment state (see below)
transactionId	string	Your transaction ID from the original order
orderStatus Values
Value	Meaning
GOT_RESOURCE	eSIM profile allocated and ready for download
Sample Payload
json
{
  "notifyType": "ORDER_STATUS",
  "notifyId": "447602ac1e5c4bb4980f786b0c2934d6",
  "eventGenerateTime": "2026-04-22T17:16:34Z",
  "content": {
    "orderNo": "B26042217160011",
    "orderStatus": "GOT_RESOURCE",
    "transactionId": "7544949834056-1-TR_50_30"
  }
}
Developer Notes
This is the most important event for order fulfillment. When you receive GOT_RESOURCE, call the Query Allocated Profiles endpoint (/api/v1/open/esim/query) with the orderNo to retrieve the ICCID and QR code.

The ICCID is not included in this event. You must query for it.

Applies to new orders only. Top-up orders do not trigger ORDER_STATUS notifications.

If this event is not received, fall back to polling the query endpoint.

ESIM_STATUS
Fired when the high-level eSIM lifecycle status changes. Covers the full lifecycle from active use through expiry, cancellation, or revocation.

Content Fields
View More
Field	Type	Always Present	Description
iccid	string	Yes	eSIM identifier
orderNo	string	Yes	Provider order number
esimTranNo	string	Yes	Provider transaction number
transactionId	string	Yes	Your transaction ID
esimStatus	string	Yes	eSIM lifecycle state
smdpStatus	string	Yes	SM-DP+ profile state
totalVolume	number	Sometimes	Total data in bytes
orderUsage	number	Sometimes	Bytes consumed
remainVolume	number	Sometimes	Bytes remaining
orderStatus	string	Rarely	Occasionally carries GOT_RESOURCE
esimStatus Values
Value	Meaning
IN_USE	Profile is active and being used
USED_UP	All data has been consumed
USED_EXPIRED	Data used and validity period has expired
UNUSED_EXPIRED	Validity expired with no data usage
CANCEL	Order was cancelled
REVOKED	Profile was administratively revoked
SUSPENDED	Profile temporarily suspended
smdpStatus Values
Value	Meaning
RELEASED	Profile created but not yet downloaded
DOWNLOAD	Profile download in progress
INSTALLATION	Profile being installed on device
ENABLED	Profile active and enabled on device
DISABLED	Profile present but disabled on device
DELETED	Profile removed from device
Common Status Combinations
These are the most frequently observed pairings (highest volume first):

View More
esimStatus	smdpStatus	What It Means
IN_USE	ENABLED	Active and turned on. The normal healthy state.
USED_EXPIRED	DISABLED	Plan finished, profile turned off. End of lifecycle.
IN_USE	INSTALLATION	Active but profile still installing on device.
IN_USE	DISABLED	User has disabled (toggled off) the eSIM on their device.
USED_EXPIRED	ENABLED	Expired but profile still enabled. Will likely be disabled soon.
USED_EXPIRED	DELETED	Expired and user deleted the profile from device. Terminal state.
USED_UP	ENABLED	All data consumed but profile still enabled. Good time to prompt top-up.
CANCEL	RELEASED	Cancelled before download. Profile was never used.
UNUSED_EXPIRED	RELEASED	Expired without ever being installed. Customer never used the eSIM.
Sample Payload
View More
json
{
  "notifyType": "ESIM_STATUS",
  "notifyId": "83eb2b243a5545d38ec26cebfcf4bd8d",
  "eventGenerateTime": "2026-04-22T17:27:44Z",
  "content": {
    "iccid": "8910300000059824319",
    "orderNo": "B26042216320015",
    "esimTranNo": "26042216320015",
    "transactionId": "7488352420083-1-ES_10_30",
    "esimStatus": "IN_USE",
    "smdpStatus": "ENABLED"
  }
}
Developer Notes
This is the best event type for tracking the overall eSIM lifecycle in your application.

A transition to IN_USE + ENABLED confirms the customer has successfully installed and activated their eSIM.

USED_UP + ENABLED is the ideal moment to prompt for a top-up.

CANCEL / REVOKED / SUSPENDED indicate non-normal states that may require customer support action.

Data volume fields (totalVolume, orderUsage, remainVolume) are not always present. Use DATA_USAGE events for reliable usage tracking.

SMDP_EVENT
The highest-volume event type. Fired by the SM-DP+ server on every low-level profile state machine transition. These reflect RSP (Remote SIM Provisioning) protocol steps.

Content Fields
View More
Field	Type	Always Present	Description
iccid	string	Yes	eSIM identifier
eid	string	Yes	eUICC Identifier (32-hex device hardware ID)
orderNo	string	Yes	Provider order number
esimTranNo	string	Yes	Provider transaction number
transactionId	string	Yes	Your transaction ID
esimStatus	string	Yes	eSIM lifecycle state (same values as ESIM_STATUS)
smdpStatus	string	Yes	SM-DP+ profile state (same values as ESIM_STATUS)
timestamp	string	Yes	Event timestamp (ISO 8601)
seqNumber	number or null	Yes	SM-DP+ protocol sequence number
notifyStatus	string	Sometimes	Operation result
notifyStatus Values
Value	Meaning
null / absent	Intermediate state transition (operation in progress)
Executed-Success	SM-DP+ operation completed successfully
Installation Lifecycle Sequence
A normal installation produces these SMDP_EVENT transitions in order:

View More
Plain Text
1. esimStatus=GOT_RESOURCE, smdpStatus=DOWNLOAD       Profile download initiated
2. esimStatus=GOT_RESOURCE, smdpStatus=INSTALLATION    Profile installing on device
3. esimStatus=GOT_RESOURCE, smdpStatus=ENABLED         Profile enabled, ready for use
4. esimStatus=IN_USE,       smdpStatus=ENABLED         User is consuming data
Sample Payload
View More
json
{
  "notifyType": "SMDP_EVENT",
  "notifyId": "7d6ab37b44b9461087569ad4393a8b4c",
  "eventGenerateTime": "2026-04-22T17:29:40Z",
  "content": {
    "iccid": "8910300000059818839",
    "eid": "89049032005008882600050326403713",
    "orderNo": "B26042112200025",
    "esimTranNo": "26042112200028",
    "transactionId": "7542454845768-1-GR_1_7",
    "esimStatus": "IN_USE",
    "smdpStatus": "ENABLED",
    "timestamp": "2026-04-22T17:29:40Z",
    "seqNumber": 113,
    "notifyStatus": "Executed-Success"
  }
}
Developer Notes
This is a high-volume event. Expect many events per eSIM throughout its lifecycle.

Unlike ESIM_STATUS, this event includes eid (the device hardware identifier) and seqNumber.

The GOT_RESOURCE esimStatus appears here during provisioning — it does not appear in ESIM_STATUS events.

DOWNLOAD without a subsequent INSTALLATION may indicate the customer had trouble installing. Consider flagging for support.

Most integrations should use ESIM_STATUS for business logic and only use SMDP_EVENT for detailed diagnostics or installation tracking.

DATA_USAGE
Fired when data consumption crosses a threshold percentage. Used for low-data warnings and usage tracking.

Content Fields
Field	Type	Description
iccid	string	eSIM identifier
orderNo	string	Provider order number
esimTranNo	string	Provider transaction number
transactionId	string	Your transaction ID
totalVolume	number	Total data allowance in bytes
orderUsage	number	Bytes consumed so far
remain	number	Bytes remaining
remainThreshold	number	Threshold that triggered this alert (decimal, e.g. 0.5 = 50%)
lastUpdateTime	string (ISO 8601)	When usage was last calculated
Sample Payload
View More
json
{
  "notifyType": "DATA_USAGE",
  "notifyId": "7cb37a1e9ed2468e9243e6ccae682125",
  "eventGenerateTime": "2026-04-22T17:21:59Z",
  "content": {
    "iccid": "89852240810732202668",
    "orderNo": "B26041615170028",
    "esimTranNo": "26041615170028",
    "transactionId": "7533748552008-1-TH_20_30",
    "totalVolume": 21474836480,
    "orderUsage": 10741066164,
    "remain": 10733770316,
    "remainThreshold": 0.5,
    "lastUpdateTime": "2026-04-22T15:53:03Z"
  }
}
Data Conversion
All values are in bytes. To convert:

Plain Text
KB = bytes / 1024
MB = bytes / 1048576
GB = bytes / 1073741824
Example from the sample above:

Total: 21,474,836,480 bytes = 20 GB

Used: 10,741,066,164 bytes = 10.0 GB (50%)

Remaining: 10,733,770,316 bytes = 10.0 GB

Developer Notes
Data usage updates are delayed 1-3 hours. Do not treat as real-time.

Receiving a DATA_USAGE event is the strongest confirmation that the eSIM is working and the customer is using data.

remainThreshold values observed: 0.5 (50%), 0.1 (10%), and others. You may receive multiple alerts as different thresholds are crossed.

Use for low-data notifications, usage dashboards, and top-up prompts.

All DATA_USAGE events reference the original order. After a top-up, totalVolume will increase but orderNo remains the original.

VALIDITY_USAGE
Fired when the eSIM's validity period is running low. Used for expiry warnings.

Content Fields
Field	Type	Description
iccid	string	eSIM identifier
orderNo	string	Provider order number
esimTranNo	string	Provider transaction number
transactionId	string	Your transaction ID
remain	number	Days remaining
totalDuration	number	Original validity period
durationUnit	string	Unit for remain and totalDuration (always DAY)
expiredTime	string (ISO 8601)	Exact expiration timestamp
Sample Payload
View More
json
{
  "notifyType": "VALIDITY_USAGE",
  "notifyId": "d84977dbcdbd48eb96379300b1605b04",
  "eventGenerateTime": "2026-04-22T17:13:54Z",
  "content": {
    "iccid": "8981440039980773689",
    "orderNo": "B26032416140018",
    "esimTranNo": "26032416140018",
    "transactionId": "6900674724119-1-JP_5_30_IIJ",
    "remain": 1,
    "totalDuration": 30,
    "durationUnit": "DAY",
    "expiredTime": "2026-04-23T17:13:19Z"
  }
}
Developer Notes
Typically fired when 1 day remains before expiration.

After expiry, no more top-ups are possible. This is the last opportunity to notify the customer.

Use expiredTime for the exact cutoff — remain is approximate.

Unlike DATA_USAGE, the remain field here is in days, not bytes.

CHECK_HEALTH
A connectivity check sent once when the webhook URL is first configured. Not related to any real eSIM or order.

Content Fields
Field	Type	Description
orderNo	string	Always "1234567890" (synthetic)
orderStatus	string	Always "Test"
Sample Payload
json
{
  "notifyType": "CHECK_HEALTH",
  "notifyId": "918ff7f6f41143078585a85797e613f7",
  "eventGenerateTime": "2026-04-22T11:31:33Z",
  "content": {
    "orderNo": "1234567890",
    "orderStatus": "Test"
  }
}
Developer Notes
Sent exactly once during webhook configuration. If you don't receive it, your endpoint URL may be misconfigured.

Respond with HTTP 200 to confirm receipt.

Ignore for all business logic. Use only for setup verification.

IP Whitelist
For additional security, you can whitelist the following sender IPs:

3.1.131.226

54.254.74.88

18.136.190.97

18.136.60.197

18.136.19.137

54.151.164.206

52.76.129.149

18.142.83.98

Note: The content object structure may vary slightly. Always inspect the received payload to understand all available fields for each notifyType.

Look at our example webhook sending and test trigger form.

AUTHORIZATION
API Key
This folder is using API Key from collectioneSIM Access API
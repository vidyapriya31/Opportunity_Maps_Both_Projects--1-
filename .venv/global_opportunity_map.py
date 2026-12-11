import pandas as pd
import folium
from folium import IFrame
from datetime import datetime

# Load the data
file_path = 'Input data here.xlsx'
data = pd.read_excel(file_path, sheet_name='data')
all_lat_long_data = pd.read_excel(file_path, sheet_name='All_Country_Lat_Long')

# ✅ Remove duplicates based on 'Sol#'
data = data.drop_duplicates(subset='Sol#')

# ✅ Handle Date Filtering
def get_date_input(prompt):
    value = input(prompt)
    if value.lower() == "none":
        return None
    try:
        return datetime.strptime(value, '%Y-%m-%d').date()
    except ValueError:
        print("Invalid date format. Please use 'YYYY-MM-DD'.")
        return None

# Get user input for date filters
posted_date = get_date_input('Enter the filter Start Due (From) date (e.g., 2025-01-02, YYYY-MM-DD) or "None": ')
due_date = get_date_input('Enter the filter End Due (To) date (e.g., 2025-01-02, YYYY-MM-DD) or "None": ')

# ✅ Clean and Convert Date Column
data['ResponseDeadLine'] = pd.to_datetime(data['ResponseDeadLine'], errors='coerce', utc=True)
data = data.dropna(subset=['ResponseDeadLine'])  # Drop invalid dates
data['ResponseDeadLine'] = data['ResponseDeadLine'].dt.date

# ✅ Filter based on date range
if posted_date:
    data = data[data['ResponseDeadLine'] >= posted_date]
if due_date:
    data = data[data['ResponseDeadLine'] <= due_date]

# ✅ Merge Data with Latitude and Longitude
data = pd.merge(data, all_lat_long_data, on='PopCountry', how='inner')
data = data.dropna(subset=['Latitude', 'Longitude'])

# ✅ Create Map
map_all = folium.Map(
    location=[20, 0],
    zoom_start=2,
    tiles='https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attr='Tiles © Esri'
)

# ✅ Get Color Based on Opportunity Count
def get_color(count):
    if count < 5:
        return '#7ED321'  # Green (small)
    elif count < 15:
        return '#ffa500'  # Orange (large)
    elif count < 50:
        return '#ff0000'  # Red (large)
    else:
        return '#ff0000'  # Red (very large)

# ✅ Group by Country for Clustered Popup
grouped_data = data.groupby('PopCountry')

# ✅ Country code to full name mapping
country_mapping = {
    'AFG': 'Afghanistan',
    'ALB': 'Albania',
    'DZA': 'Algeria',
    'AND': 'Andorra',
    'AGO': 'Angola',
    'ATG': 'Antigua and Barbuda',
    'ARG': 'Argentina',
    'ARM': 'Armenia',
    'AUS': 'Australia',
    'AUT': 'Austria',
    'AZE': 'Azerbaijan',
    'BHS': 'Bahamas',
    'BHR': 'Bahrain',
    'BGD': 'Bangladesh',
    'BRB': 'Barbados',
    'BLR': 'Belarus',
    'BEL': 'Belgium',
    'BLZ': 'Belize',
    'BEN': 'Benin',
    'BTN': 'Bhutan',
    'BOL': 'Bolivia',
    'BIH': 'Bosnia and Herzegovina',
    'BWA': 'Botswana',
    'BRA': 'Brazil',
    'BRN': 'Brunei',
    'BGR': 'Bulgaria',
    'BFA': 'Burkina Faso',
    'BDI': 'Burundi',
    'CPV': 'Cabo Verde',
    'KHM': 'Cambodia',
    'CMR': 'Cameroon',
    'CAN': 'Canada',
    'CAF': 'Central African Republic',
    'TCD': 'Chad',
    'CHL': 'Chile',
    'CHN': 'China',
    'COL': 'Colombia',
    'COM': 'Comoros',
    'COG': 'Congo',
    'CRI': 'Costa Rica',
    'CIV': "Cote d'Ivoire",
    'HRV': 'Croatia',
    'CUB': 'Cuba',
    'CYP': 'Cyprus',
    'CZE': 'Czechia',
    'COD': 'Democratic Republic of the Congo',
    'DNK': 'Denmark',
    'DJI': 'Djibouti',
    'DMA': 'Dominica',
    'DOM': 'Dominican Republic',
    'ECU': 'Ecuador',
    'EGY': 'Egypt',
    'SLV': 'El Salvador',
    'GNQ': 'Equatorial Guinea',
    'ERI': 'Eritrea',
    'EST': 'Estonia',
    'SWZ': 'Eswatini',
    'ETH': 'Ethiopia',
    'FJI': 'Fiji',
    'FIN': 'Finland',
    'FRA': 'France',
    'GAB': 'Gabon',
    'GMB': 'Gambia',
    'GEO': 'Georgia',
    'DEU': 'Germany',
    'GHA': 'Ghana',
    'GRC': 'Greece',
    'GRD': 'Grenada',
    'GTM': 'Guatemala',
    'GIN': 'Guinea',
    'GNB': 'Guinea-Bissau',
    'GUY': 'Guyana',
    'HTI': 'Haiti',
    'HND': 'Honduras',
    'HUN': 'Hungary',
    'ISL': 'Iceland',
    'IND': 'India',
    'IDN': 'Indonesia',
    'IRN': 'Iran',
    'IRQ': 'Iraq',
    'IRL': 'Ireland',
    'ISR': 'Israel',
    'ITA': 'Italy',
    'JAM': 'Jamaica',
    'JPN': 'Japan',
    'JOR': 'Jordan',
    'KAZ': 'Kazakhstan',
    'KEN': 'Kenya',
    'KIR': 'Kiribati',
    'KWT': 'Kuwait',
    'KGZ': 'Kyrgyzstan',
    'LAO': 'Laos',
    'LVA': 'Latvia',
    'LBN': 'Lebanon',
    'LSO': 'Lesotho',
    'LBR': 'Liberia',
    'LBY': 'Libya',
    'LIE': 'Liechtenstein',
    'LTU': 'Lithuania',
    'LUX': 'Luxembourg',
    'MDG': 'Madagascar',
    'MWI': 'Malawi',
    'MYS': 'Malaysia',
    'MDV': 'Maldives',
    'MLI': 'Mali',
    'MLT': 'Malta',
    'MHL': 'Marshall Islands',
    'MRT': 'Mauritania',
    'MUS': 'Mauritius',
    'MEX': 'Mexico',
    'FSM': 'Micronesia',
    'MDA': 'Moldova',
    'MCO': 'Monaco',
    'MNG': 'Mongolia',
    'MNE': 'Montenegro',
    'MAR': 'Morocco',
    'MOZ': 'Mozambique',
    'MMR': 'Myanmar',
    'NAM': 'Namibia',
    'NRU': 'Nauru',
    'NPL': 'Nepal',
    'NLD': 'Netherlands',
    'NZL': 'New Zealand',
    'NIC': 'Nicaragua',
    'NER': 'Niger',
    'NGA': 'Nigeria',
    'PRK': 'North Korea',
    'MKD': 'North Macedonia',
    'NOR': 'Norway',
    'OMN': 'Oman',
    'PAK': 'Pakistan',
    'PLW': 'Palau',
    'PAN': 'Panama',
    'PNG': 'Papua New Guinea',
    'PRY': 'Paraguay',
    'PER': 'Peru',
    'PHL': 'Philippines',
    'POL': 'Poland',
    'PRT': 'Portugal',
    'QAT': 'Qatar',
    'ROU': 'Romania',
    'RUS': 'Russia',
    'RWA': 'Rwanda',
    'KNA': 'Saint Kitts and Nevis',
    'LCA': 'Saint Lucia',
    'VCT': 'Saint Vincent and the Grenadines',
    'WSM': 'Samoa',
    'SMR': 'San Marino',
    'STP': 'Sao Tome and Principe',
    'SAU': 'Saudi Arabia',
    'SEN': 'Senegal',
    'SRB': 'Serbia',
    'SYC': 'Seychelles',
    'SLE': 'Sierra Leone',
    'SGP': 'Singapore',
    'SVK': 'Slovakia',
    'SVN': 'Slovenia',
    'SLB': 'Solomon Islands',
    'SOM': 'Somalia',
    'ZAF': 'South Africa',
    'KOR': 'South Korea',
    'SSD': 'South Sudan',
    'ESP': 'Spain',
    'LKA': 'Sri Lanka',
    'SDN': 'Sudan',
    'SUR': 'Suriname',
    'SWE': 'Sweden',
    'CHE': 'Switzerland',
    'SYR': 'Syria',
    'TWN': 'Taiwan',
    'TJK': 'Tajikistan',
    'TZA': 'Tanzania',
    'THA': 'Thailand',
    'TLS': 'Timor-Leste',
    'TGO': 'Togo',
    'TON': 'Tonga',
    'TTO': 'Trinidad and Tobago',
    'TUN': 'Tunisia',
    'TUR': 'Turkey',
    'TKM': 'Turkmenistan',
    'TUV': 'Tuvalu',
    'UGA': 'Uganda',
    'UKR': 'Ukraine',
    'ARE': 'United Arab Emirates',
    'GBR': 'United Kingdom',
    'USA': 'United States of America',
    'URY': 'Uruguay',
    'UZB': 'Uzbekistan',
    'VUT': 'Vanuatu',
    'VAT': 'Vatican City',
    'VEN': 'Venezuela',
    'VNM': 'Vietnam',
    'YEM': 'Yemen',
    'ZMB': 'Zambia',
    'ZWE': 'Zimbabwe'
}


for country, group in grouped_data:
    lat = group['Latitude'].mean()
    lon = group['Longitude'].mean()
    total_opportunities = len(group)

    color = get_color(total_opportunities)
    full_country_name = country_mapping.get(country, country)

    # ✅ Build the list content for the popup
    html_content = f"""
    <h4 style="margin-bottom: 10px; color: #2C3E50;">Opportunities in {full_country_name}</h4>
    <div style="height: 250px; overflow-y: auto; padding-right: 5px; border: 1px solid #ccc; border-radius: 5px;">
        <ol style="padding-left: 20px; margin: 0;">
    """

    for i, (_, row) in enumerate(group.iterrows(), start=1):
        title = row.get('Title', 'N/A')
        sol = row.get('Sol#', 'N/A')
        opp_type = row.get('Type', 'N/A')
        naics = row.get('NaicsCode', 'N/A')
        deadline = pd.to_datetime(row['ResponseDeadLine']).strftime('%Y-%m-%d') if pd.notna(row['ResponseDeadLine']) else 'N/A'
        link = row.get('Link', '#')

        html_content += f"""
            <li style="
                margin-bottom: 15px; 
                padding: 12px; 
                background-color: #f9f9f9; 
                border: 1px solid #ddd; 
                border-radius: 8px;
                list-style-type: decimal;
            ">
                <b style="color: #2C3E50; font-size: 14px;">{i}. {title}</b><br>
                <span style="color: #7F8C8D; font-size: 12px;">
                    <b>Sol#:</b> {sol} | <b>Type:</b> {opp_type} | <b>NAICS:</b> {naics}
                </span><br>
                <span style="color: #E74C3C; font-size: 12px;">
                    <b>Deadline:</b> {deadline}
                </span><br>
                <a href="{link}" target="_blank" style="
                    color: #3498DB; 
                    text-decoration: none;
                    font-size: 12px;
                " onmouseover="this.style.color='#2C3E50'" onmouseout="this.style.color='#3498DB'">
                    🔗 View Details
                </a>
            </li>
        """

    html_content += """
        </ol>
    </div>
    """

    # ✅ Add a single marker with the TOTAL opportunity count
    iframe = IFrame(html_content, width=400, height=300)
    popup = folium.Popup(iframe, max_width=400)

    folium.Marker(
        location=[lat, lon],
        icon=folium.DivIcon(
            html=f"""
                <div style="
                    background-color: {color};
                    color: white;
                    padding: 6px 12px;
                    border-radius: 20px;
                    font-size: 14px;
                    font-weight: bold;
                    text-align: center;
                    box-shadow: 2px 2px 6px rgba(0,0,0,0.3);
                    min-width: 30px;
                ">
                    {total_opportunities}
                </div>
            """
        ),
        popup=popup
    ).add_to(map_all)

# ✅ Save Map
map_all.save('v9all-Interactive_Opportunity_Map.html')
print("✅ Map successfully created: 'Interactive_Opportunity_Map.html'")

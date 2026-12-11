import pandas as pd
import folium
from folium import IFrame
from folium.plugins import MarkerCluster
from datetime import datetime

# Load the data
file_path = 'Input data here.xlsx'
data = pd.read_excel(file_path, sheet_name='data')
usa_data = pd.read_excel(file_path, sheet_name='USA_State')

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
data = data.dropna(subset=['ResponseDeadLine'])
data['ResponseDeadLine'] = data['ResponseDeadLine'].dt.date

# ✅ Filter based on date range
if posted_date:
    data = data[data['ResponseDeadLine'] >= posted_date]
if due_date:
    data = data[data['ResponseDeadLine'] <= due_date]

# ✅ Merge Data with Latitude and Longitude (USA-specific)
data = pd.merge(data, usa_data, on='PopState', how='inner')
data = data.dropna(subset=['Latitude', 'Longitude'])

# ✅ U.S. State Code to Full Name Mapping
state_mapping = {
    'AL': 'Alabama', 'AK': 'Alaska', 'AZ': 'Arizona', 'AR': 'Arkansas', 'CA': 'California',
    'CO': 'Colorado', 'CT': 'Connecticut', 'DE': 'Delaware', 'FL': 'Florida', 'GA': 'Georgia',
    'HI': 'Hawaii', 'ID': 'Idaho', 'IL': 'Illinois', 'IN': 'Indiana', 'IA': 'Iowa',
    'KS': 'Kansas', 'KY': 'Kentucky', 'LA': 'Louisiana', 'ME': 'Maine', 'MD': 'Maryland',
    'MA': 'Massachusetts', 'MI': 'Michigan', 'MN': 'Minnesota', 'MS': 'Mississippi', 'MO': 'Missouri',
    'MT': 'Montana', 'NE': 'Nebraska', 'NV': 'Nevada', 'NH': 'New Hampshire', 'NJ': 'New Jersey',
    'NM': 'New Mexico', 'NY': 'New York', 'NC': 'North Carolina', 'ND': 'North Dakota', 'OH': 'Ohio',
    'OK': 'Oklahoma', 'OR': 'Oregon', 'PA': 'Pennsylvania', 'RI': 'Rhode Island', 'SC': 'South Carolina',
    'SD': 'South Dakota', 'TN': 'Tennessee', 'TX': 'Texas', 'UT': 'Utah', 'VT': 'Vermont',
    'VA': 'Virginia', 'WA': 'Washington', 'WV': 'West Virginia', 'WI': 'Wisconsin', 'WY': 'Wyoming',
    'DC': 'District of Columbia'
}

# ✅ Create USA Map
map_usa = folium.Map(
    location=[37.0902, -95.7129],
    zoom_start=4,
    tiles='Esri.WorldStreetMap'
)
# ✅ Get Color Based on Opportunity Count
def get_color(count):
    if count < 5:
        return '#7ED321'  # Green (small)
    elif count < 15:
        return '#ffa500'  # Orange (medium)
    elif count < 50:
        return '#ff0000'  # Red (large)
    else:
        return '#8B0000'  # Dark red (very large)

# ✅ Group by State for Clustered Popup
grouped_data = data.groupby('PopState')

for state, group in grouped_data:
    lat = group['Latitude'].mean()
    lon = group['Longitude'].mean()
    total_opportunities = len(group)

    color = get_color(total_opportunities)
    full_state_name = state_mapping.get(state, state)

    # ✅ Build the list content for the popup
    html_content = f"""
    <h4 style="margin-bottom: 10px; color: #2C3E50;">Opportunities in {full_state_name}</h4>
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
    ).add_to(map_usa)

# ✅ Save Map
map_usa.save('USA_Interactive_Opportunity_Map.html')
print("✅ Map successfully created: 'USA_Interactive_Opportunity_Map.html'")

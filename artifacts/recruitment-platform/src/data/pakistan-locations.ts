export const PAKISTAN_STATES_CITIES: Record<string, string[]> = {
  "Punjab": [
    "Lahore", "Faisalabad", "Rawalpindi", "Multan", "Gujranwala",
    "Sialkot", "Bahawalpur", "Sargodha", "Sahiwal", "Sheikhupura",
    "Gujrat", "Rahim Yar Khan", "Jhang", "Kasur", "Dera Ghazi Khan",
    "Okara", "Muzaffargarh", "Mianwali", "Chiniot", "Jhelum",
    "Vehari", "Khanewal", "Hafizabad", "Attock", "Toba Tek Singh",
    "Chakwal", "Narowal", "Bhakkar", "Pakpattan", "Lodhran",
    "Layyah", "Mandi Bahauddin", "Rajanpur", "Khushab", "Nankana Sahib",
  ],
  "Sindh": [
    "Karachi", "Hyderabad", "Sukkur", "Larkana", "Nawabshah",
    "Mirpur Khas", "Jacobabad", "Shikarpur", "Khairpur", "Dadu",
    "Thatta", "Badin", "Tando Allahyar", "Tando Muhammad Khan",
    "Umerkot", "Ghotki", "Sanghar", "Naushahro Feroze", "Kashmore",
    "Jamshoro", "Matiari", "Tharparkar", "Sujawal", "Korangi",
  ],
  "Khyber Pakhtunkhwa": [
    "Peshawar", "Mardan", "Abbottabad", "Mingora", "Mansehra",
    "Kohat", "Dera Ismail Khan", "Charsadda", "Nowshera", "Swabi",
    "Bannu", "Haripur", "Lakki Marwat", "Tank", "Batagram",
    "Hangu", "Shangla", "Buner", "Lower Dir", "Upper Dir",
    "Chitral", "Karak", "Timergara", "Malakand", "Daggar",
  ],
  "Balochistan": [
    "Quetta", "Gwadar", "Turbat", "Khuzdar", "Hub",
    "Chaman", "Sibi", "Zhob", "Loralai", "Mastung",
    "Pishin", "Kalat", "Nushki", "Dera Bugti", "Jaffarabad",
    "Dera Murad Jamali", "Panjgur", "Bela", "Awaran", "Musakhel",
    "Washuk", "Kohlu", "Kech", "Harnai", "Sherani",
  ],
  "Islamabad Capital Territory": [
    "Islamabad",
  ],
  "Azad Jammu & Kashmir": [
    "Muzaffarabad", "Mirpur", "Bhimber", "Kotli", "Rawalakot",
    "Bagh", "Pallandri", "Hajira", "Hattian Bala", "Neelum",
    "Athmuqam", "Sudhanoti", "Haveli",
  ],
  "Gilgit-Baltistan": [
    "Gilgit", "Skardu", "Chilas", "Hunza", "Ghizer",
    "Astore", "Kharmang", "Shigar", "Nagar", "Gahkuch",
  ],
};

export const PAKISTAN_STATES = Object.keys(PAKISTAN_STATES_CITIES);

export function getCitiesForState(state: string): string[] {
  return PAKISTAN_STATES_CITIES[state] || [];
}

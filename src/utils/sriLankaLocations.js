export const SRI_LANKA_MARKETPLACE_CONFIG = Object.freeze({
  countryCode: 'LK',
  countryName: 'Sri Lanka',
  currencyCode: 'LKR',
  currencySymbol: 'Rs.'
});

export const INTERNATIONAL_DELIVERY_REJECT_MESSAGE =
  'We currently deliver within Sri Lanka only. Please enter a Sri Lankan delivery address.';

export const SRI_LANKA_PROVINCES = [
  'Western',
  'Central',
  'Southern',
  'Northern',
  'Eastern',
  'North Western',
  'North Central',
  'Uva',
  'Sabaragamuwa'
];

export const SRI_LANKA_DISTRICTS = {
  Western: ['Colombo', 'Gampaha', 'Kalutara'],
  Central: ['Kandy', 'Matale', 'Nuwara Eliya'],
  Southern: ['Galle', 'Matara', 'Hambantota'],
  Northern: ['Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu'],
  Eastern: ['Batticaloa', 'Ampara', 'Trincomalee'],
  'North Western': ['Kurunegala', 'Puttalam'],
  'North Central': ['Anuradhapura', 'Polonnaruwa'],
  Uva: ['Badulla', 'Monaragala'],
  Sabaragamuwa: ['Ratnapura', 'Kegalle']
};

export const ALL_SRI_LANKA_DISTRICTS = Object.values(SRI_LANKA_DISTRICTS).flat().sort();

export const getProvinceForDistrict = (district) => {
  for (const [province, districts] of Object.entries(SRI_LANKA_DISTRICTS)) {
    if (districts.includes(district)) return province;
  }
  return 'Western';
};

export const isValidProvinceDistrictPair = (province, district) => {
  if (!province || !district) return false;
  return Boolean(SRI_LANKA_DISTRICTS[province]?.includes(district));
};

export const formatSriLankanLocationLabel = ({ city, district, province, locality } = {}) => {
  const parts = [];
  if (locality?.trim() && locality.trim().toLowerCase() !== city?.trim().toLowerCase()) {
    parts.push(locality.trim());
  }
  if (city?.trim()) {
    parts.push(city.trim());
  }
  if (district?.trim()) {
    parts.push(`${district.trim()} District`);
  }
  if (province?.trim()) {
    parts.push(`${province.trim()} Province`);
  }
  parts.push('Sri Lanka');
  return parts.join(', ');
};

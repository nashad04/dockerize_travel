import React, { useState, useEffect, useLayoutEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { DateRangePicker } from "rsuite";
import { ChevronDown, Minus, Plus, Users } from "lucide-react";
import {BackendUrl} from "../../BackendUrl";
import Select from "react-select";

// Phone country codes data
const PhoneCodes = Object.freeze({
  AF: { primary: "Afghanistan", secondary: "+93" },
  AX: { primary: "Aland Islands", secondary: "+358" },
  AL: { primary: "Albania", secondary: "+355" },
  DZ: { primary: "Algeria", secondary: "+213" },
  AS: { primary: "AmericanSamoa", secondary: "+1684" },
  AD: { primary: "Andorra", secondary: "+376" },
  AO: { primary: "Angola", secondary: "+244" },
  AI: { primary: "Anguilla", secondary: "+1264" },
  AQ: { primary: "Antarctica", secondary: "+672" },
  AG: { primary: "Antigua and Barbuda", secondary: "+1268" },
  AR: { primary: "Argentina", secondary: "+54" },
  AM: { primary: "Armenia", secondary: "+374" },
  AW: { primary: "Aruba", secondary: "+297" },
  AU: { primary: "Australia", secondary: "+61" },
  AT: { primary: "Austria", secondary: "+43" },
  AZ: { primary: "Azerbaijan", secondary: "+994" },
  BS: { primary: "Bahamas", secondary: "+1242" },
  BH: { primary: "Bahrain", secondary: "+973" },
  BD: { primary: "Bangladesh", secondary: "+880" },
  BB: { primary: "Barbados", secondary: "+1246" },
  BY: { primary: "Belarus", secondary: "+375" },
  BE: { primary: "Belgium", secondary: "+32" },
  BZ: { primary: "Belize", secondary: "+501" },
  BJ: { primary: "Benin", secondary: "+229" },
  BM: { primary: "Bermuda", secondary: "+1441" },
  BT: { primary: "Bhutan", secondary: "+975" },
  BO: { primary: "Bolivia, Plurinational State of", secondary: "+591" },
  BA: { primary: "Bosnia and Herzegovina", secondary: "+387" },
  BW: { primary: "Botswana", secondary: "+267" },
  BR: { primary: "Brazil", secondary: "+55" },
  IO: { primary: "British Indian Ocean Territory", secondary: "+246" },
  BN: { primary: "Brunei Darussalam", secondary: "+673" },
  BG: { primary: "Bulgaria", secondary: "+359" },
  BF: { primary: "Burkina Faso", secondary: "+226" },
  BI: { primary: "Burundi", secondary: "+257" },
  KH: { primary: "Cambodia", secondary: "+855" },
  CM: { primary: "Cameroon", secondary: "+237" },
  CA: { primary: "Canada", secondary: "+1" },
  CV: { primary: "Cape Verde", secondary: "+238" },
  KY: { primary: "Cayman Islands", secondary: "+345" },
  CF: { primary: "Central African Republic", secondary: "+236" },
  TD: { primary: "Chad", secondary: "+235" },
  CL: { primary: "Chile", secondary: "+56" },
  CN: { primary: "China", secondary: "+86" },
  CX: { primary: "Christmas Island", secondary: "+61" },
  CC: { primary: "Cocos (Keeling) Islands", secondary: "+61" },
  CO: { primary: "Colombia", secondary: "+57" },
  KM: { primary: "Comoros", secondary: "+269" },
  CG: { primary: "Congo", secondary: "+242" },
  CD: { primary: "Congo, The Democratic Republic of the Congo", secondary: "+243" },
  CK: { primary: "Cook Islands", secondary: "+682" },
  CR: { primary: "Costa Rica", secondary: "+506" },
  CI: { primary: "Cote d'Ivoire", secondary: "+225" },
  HR: { primary: "Croatia", secondary: "+385" },
  CU: { primary: "Cuba", secondary: "+53" },
  CY: { primary: "Cyprus", secondary: "+357" },
  CZ: { primary: "Czech Republic", secondary: "+420" },
  DK: { primary: "Denmark", secondary: "+45" },
  DJ: { primary: "Djibouti", secondary: "+253" },
  DM: { primary: "Dominica", secondary: "+1767" },
  DO: { primary: "Dominican Republic", secondary: "+1849" },
  EC: { primary: "Ecuador", secondary: "+593" },
  EG: { primary: "Egypt", secondary: "+20" },
  SV: { primary: "El Salvador", secondary: "+503" },
  GQ: { primary: "Equatorial Guinea", secondary: "+240" },
  ER: { primary: "Eritrea", secondary: "+291" },
  EE: { primary: "Estonia", secondary: "+372" },
  ET: { primary: "Ethiopia", secondary: "+251" },
  FK: { primary: "Falkland Islands (Malvinas)", secondary: "+500" },
  FO: { primary: "Faroe Islands", secondary: "+298" },
  FJ: { primary: "Fiji", secondary: "+679" },
  FI: { primary: "Finland", secondary: "+358" },
  FR: { primary: "France", secondary: "+33" },
  GF: { primary: "French Guiana", secondary: "+594" },
  PF: { primary: "French Polynesia", secondary: "+689" },
  GA: { primary: "Gabon", secondary: "+241" },
  GM: { primary: "Gambia", secondary: "+220" },
  GE: { primary: "Georgia", secondary: "+995" },
  DE: { primary: "Germany", secondary: "+49" },
  GH: { primary: "Ghana", secondary: "+233" },
  GI: { primary: "Gibraltar", secondary: "+350" },
  GR: { primary: "Greece", secondary: "+30" },
  GL: { primary: "Greenland", secondary: "+299" },
  GD: { primary: "Grenada", secondary: "+1473" },
  GP: { primary: "Guadeloupe", secondary: "+590" },
  GU: { primary: "Guam", secondary: "+1671" },
  GT: { primary: "Guatemala", secondary: "+502" },
  GG: { primary: "Guernsey", secondary: "+44" },
  GN: { primary: "Guinea", secondary: "+224" },
  GW: { primary: "Guinea-Bissau", secondary: "+245" },
  GY: { primary: "Guyana", secondary: "+595" },
  HT: { primary: "Haiti", secondary: "+509" },
  VA: { primary: "Holy See (Vatican City State)", secondary: "+379" },
  HN: { primary: "Honduras", secondary: "+504" },
  HK: { primary: "Hong Kong", secondary: "+852" },
  HU: { primary: "Hungary", secondary: "+36" },
  IS: { primary: "Iceland", secondary: "+354" },
  IN: { primary: "India", secondary: "+91" },
  ID: { primary: "Indonesia", secondary: "+62" },
  IR: { primary: "Iran, Islamic Republic of Persian Gulf", secondary: "+98" },
  IQ: { primary: "Iraq", secondary: "+964" },
  IE: { primary: "Ireland", secondary: "+353" },
  IM: { primary: "Isle of Man", secondary: "+44" },
  IL: { primary: "Israel", secondary: "+972" },
  IT: { primary: "Italy", secondary: "+39" },
  JM: { primary: "Jamaica", secondary: "+1876" },
  JP: { primary: "Japan", secondary: "+81" },
  JE: { primary: "Jersey", secondary: "+44" },
  JO: { primary: "Jordan", secondary: "+962" },
  KZ: { primary: "Kazakhstan", secondary: "+77" },
  KE: { primary: "Kenya", secondary: "+254" },
  KI: { primary: "Kiribati", secondary: "+686" },
  KP: { primary: "Korea, Democratic People's Republic of Korea", secondary: "+850" },
  KR: { primary: "Korea, Republic of South Korea", secondary: "+82" },
  KW: { primary: "Kuwait", secondary: "+965" },
  KG: { primary: "Kyrgyzstan", secondary: "+996" },
  LA: { primary: "Laos", secondary: "+856" },
  LV: { primary: "Latvia", secondary: "+371" },
  LB: { primary: "Lebanon", secondary: "+961" },
  LS: { primary: "Lesotho", secondary: "+266" },
  LR: { primary: "Liberia", secondary: "+231" },
  LY: { primary: "Libyan Arab Jamahiriya", secondary: "+218" },
  LI: { primary: "Liechtenstein", secondary: "+423" },
  LT: { primary: "Lithuania", secondary: "+370" },
  LU: { primary: "Luxembourg", secondary: "+352" },
  MO: { primary: "Macao", secondary: "+853" },
  MK: { primary: "Macedonia", secondary: "+389" },
  MG: { primary: "Madagascar", secondary: "+261" },
  MW: { primary: "Malawi", secondary: "+265" },
  MY: { primary: "Malaysia", secondary: "+60" },
  MV: { primary: "Maldives", secondary: "+960" },
  ML: { primary: "Mali", secondary: "+223" },
  MT: { primary: "Malta", secondary: "+356" },
  MH: { primary: "Marshall Islands", secondary: "+692" },
  MQ: { primary: "Martinique", secondary: "+596" },
  MR: { primary: "Mauritania", secondary: "+222" },
  MU: { primary: "Mauritius", secondary: "+230" },
  YT: { primary: "Mayotte", secondary: "+262" },
  MX: { primary: "Mexico", secondary: "+52" },
  FM: { primary: "Micronesia, Federated States of Micronesia", secondary: "+691" },
  MD: { primary: "Moldova", secondary: "+373" },
  MC: { primary: "Monaco", secondary: "+377" },
  MN: { primary: "Mongolia", secondary: "+976" },
  ME: { primary: "Montenegro", secondary: "+382" },
  MS: { primary: "Montserrat", secondary: "+1664" },
  MA: { primary: "Morocco", secondary: "+212" },
  MZ: { primary: "Mozambique", secondary: "+258" },
  MM: { primary: "Myanmar", secondary: "+95" },
  NA: { primary: "Namibia", secondary: "+264" },
  NR: { primary: "Nauru", secondary: "+674" },
  NP: { primary: "Nepal", secondary: "+977" },
  NL: { primary: "Netherlands", secondary: "+31" },
  AN: { primary: "Netherlands Antilles", secondary: "+599" },
  NC: { primary: "New Caledonia", secondary: "+687" },
  NZ: { primary: "New Zealand", secondary: "+64" },
  NI: { primary: "Nicaragua", secondary: "+505" },
  NE: { primary: "Niger", secondary: "+227" },
  NG: { primary: "Nigeria", secondary: "+234" },
  NU: { primary: "Niue", secondary: "+683" },
  NF: { primary: "Norfolk Island", secondary: "+672" },
  MP: { primary: "Northern Mariana Islands", secondary: "+1670" },
  NO: { primary: "Norway", secondary: "+47" },
  OM: { primary: "Oman", secondary: "+968" },
  PK: { primary: "Pakistan", secondary: "+92" },
  PW: { primary: "Palau", secondary: "+680" },
  PS: { primary: "Palestinian Territory, Occupied", secondary: "+970" },
  PA: { primary: "Panama", secondary: "+507" },
  PG: { primary: "Papua New Guinea", secondary: "+675" },
  PY: { primary: "Paraguay", secondary: "+595" },
  PE: { primary: "Peru", secondary: "+51" },
  PH: { primary: "Philippines", secondary: "+63" },
  PN: { primary: "Pitcairn", secondary: "+872" },
  PL: { primary: "Poland", secondary: "+48" },
  PT: { primary: "Portugal", secondary: "+351" },
  PR: { primary: "Puerto Rico", secondary: "+1939" },
  QA: { primary: "Qatar", secondary: "+974" },
  RE: { primary: "Reunion", secondary: "+262" },
  RO: { primary: "Romania", secondary: "+40" },
  RU: { primary: "Russia", secondary: "+7" },
  RW: { primary: "Rwanda", secondary: "+250" },
  BL: { primary: "Saint Barthelemy", secondary: "+590" },
  SH: { primary: "Saint Helena, Ascension and Tristan Da Cunha", secondary: "+290" },
  KN: { primary: "Saint Kitts and Nevis", secondary: "+1869" },
  LC: { primary: "Saint Lucia", secondary: "+1758" },
  MF: { primary: "Saint Martin", secondary: "+590" },
  PM: { primary: "Saint Pierre and Miquelon", secondary: "+508" },
  VC: { primary: "Saint Vincent and the Grenadines", secondary: "+1784" },
  WS: { primary: "Samoa", secondary: "+685" },
  SM: { primary: "San Marino", secondary: "+378" },
  ST: { primary: "Sao Tome and Principe", secondary: "+239" },
  SA: { primary: "Saudi Arabia", secondary: "+966" },
  SN: { primary: "Senegal", secondary: "+221" },
  RS: { primary: "Serbia", secondary: "+381" },
  SC: { primary: "Seychelles", secondary: "+248" },
  SL: { primary: "Sierra Leone", secondary: "+232" },
  SG: { primary: "Singapore", secondary: "+65" },
  SK: { primary: "Slovakia", secondary: "+421" },
  SI: { primary: "Slovenia", secondary: "+386" },
  SB: { primary: "Solomon Islands", secondary: "+677" },
  SO: { primary: "Somalia", secondary: "+252" },
  ZA: { primary: "South Africa", secondary: "+27" },
  GS: { primary: "South Georgia and the South Sandwich Islands", secondary: "+500" },
  SS: { primary: "South Sudan", secondary: "+211" },
  ES: { primary: "Spain", secondary: "+34" },
  LK: { primary: "Sri Lanka", secondary: "+94" },
  SD: { primary: "Sudan", secondary: "+249" },
  SR: { primary: "Suriname", secondary: "+597" },
  SJ: { primary: "Svalbard and Jan Mayen", secondary: "+47" },
  SZ: { primary: "Swaziland", secondary: "+268" },
  SE: { primary: "Sweden", secondary: "+46" },
  CH: { primary: "Switzerland", secondary: "+41" },
  SY: { primary: "Syrian Arab Republic", secondary: "+963" },
  TW: { primary: "Taiwan", secondary: "+886" },
  TJ: { primary: "Tajikistan", secondary: "+992" },
  TZ: { primary: "Tanzania, United Republic of Tanzania", secondary: "+255" },
  TH: { primary: "Thailand", secondary: "+66" },
  TL: { primary: "Timor-Leste", secondary: "+670" },
  TG: { primary: "Togo", secondary: "+228" },
  TK: { primary: "Tokelau", secondary: "+690" },
  TO: { primary: "Tonga", secondary: "+676" },
  TT: { primary: "Trinidad and Tobago", secondary: "+1868" },
  TN: { primary: "Tunisia", secondary: "+216" },
  TR: { primary: "Turkey", secondary: "+90" },
  TM: { primary: "Turkmenistan", secondary: "+993" },
  TC: { primary: "Turks and Caicos Islands", secondary: "+1649" },
  TV: { primary: "Tuvalu", secondary: "+688" },
  UG: { primary: "Uganda", secondary: "+256" },
  UA: { primary: "Ukraine", secondary: "+380" },
  AE: { primary: "United Arab Emirates", secondary: "+971" },
  GB: { primary: "United Kingdom", secondary: "+44" },
  US: { primary: "United States", secondary: "+1" },
  UY: { primary: "Uruguay", secondary: "+598" },
  UZ: { primary: "Uzbekistan", secondary: "+998" },
  VU: { primary: "Vanuatu", secondary: "+678" },
  VE: { primary: "Venezuela, Bolivarian Republic of Venezuela", secondary: "+58" },
  VN: { primary: "Vietnam", secondary: "+84" },
  VG: { primary: "Virgin Islands, British", secondary: "+1284" },
  VI: { primary: "Virgin Islands, U.S.", secondary: "+1340" },
  WF: { primary: "Wallis and Futuna", secondary: "+681" },
  YE: { primary: "Yemen", secondary: "+967" },
  ZM: { primary: "Zambia", secondary: "+260" },
  ZW: { primary: "Zimbabwe", secondary: "+263" },
});

// Create options for react-select
const countryOptions = Object.entries(PhoneCodes).map(
  ([code, { primary, secondary }]) => ({
    value: code,
    label: primary,
    code: secondary,
    flag: `https://flagcdn.com/w40/${code.toLowerCase()}.png`,
  })
);

// Custom components for react-select
const customSingleValue = ({ data }) => (
  <div className="flex items-center gap-2">
    <img src={data.flag} alt="flag" className="w-5 h-4 rounded-sm border" />
    <span className="text-white ml-1">{data.code}</span>
  </div>
);

const customOption = (props) => {
  const { data, innerRef, innerProps } = props;
  return (
    <div
      ref={innerRef}
      {...innerProps}
      className="flex items-center gap-3 px-3 py-2 hover:bg-gray-800 cursor-pointer"
    >
      <img src={data.flag} alt="flag" className="w-5 h-4 rounded-sm border" />
      <span className="flex-1 text-sm text-white">{data.label}</span>
      <span className="text-sm text-gray-300">{data.code}</span>
    </div>
  );
};

const customStyles = {
  control: (provided) => ({
    ...provided,
    backgroundColor: '#000000',
    borderColor: '#ffffff',
    borderWidth: '1px',
    boxShadow: 'none',
    '&:hover': {
      borderColor: '#ffffff',
    },
    '&:focus-within': {
      borderColor: '#ffffff',
      boxShadow: 'none',
    },
  }),
  menu: (provided) => ({
    ...provided,
    zIndex: 9999,
    backgroundColor: '#000000',
    border: '1px solid #ffffff',
    minWidth: '300px',
    width: 'auto',
  }),
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isFocused ? '#333333' : '#000000',
    color: '#ffffff',
    '&:hover': {
      backgroundColor: '#333333',
    },
  }),
  singleValue: (provided) => ({
    ...provided,
    color: '#ffffff',
  }),
  input: (provided) => ({
    ...provided,
    color: '#ffffff',
  }),
  placeholder: (provided) => ({
    ...provided,
    color: '#ffffff',
    opacity: 0.7,
  }),
};

const HotelBookingForm = ({
  adults,
  setAdults,
  childrenAges,
  setChildrenAges,
}) => {
  const [travellingWithPets, setTravellingWithPets] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const incrementCounter = (setter, value) => {
    setter(value + 1);
  };

  const decrementCounter = (setter, value) => {
    if (value > 0) setter(value - 1);
  };

  // Handle children count and ages
  const handleAddChild = () => {
    setChildrenAges([...childrenAges, "Age needed"]);
  };

  const handleRemoveChild = () => {
    if (childrenAges.length > 0) {
      setChildrenAges(childrenAges.slice(0, -1));
    }
  };

  const handleChildAgeChange = (idx, value) => {
    const updatedAges = [...childrenAges];
    updatedAges[idx] = value;
    setChildrenAges(updatedAges);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white mb-6">
      {/* Header Section */}
      <div className="bg-gray-600 px-4 py-3 text-white flex items-center gap-2">
        <Users size={20} />
        <span className="font-medium">
          {adults} adults • {childrenAges.length} child • 1 room
        </span>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="ml-auto focus:outline-none"
          aria-label="Toggle booking form"
        >
          <ChevronDown
            size={16}
            className={`transition-transform ${showForm ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* Form Content - Conditionally Rendered */}
      {showForm && (
        <div className="p-4 space-y-6 bg-gray-700">
          {/* Adults Section */}
          <div className="flex items-center justify-between">
            <span className="text-white font-medium">Adults</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => decrementCounter(setAdults, adults)}
                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <Minus size={16} className="text-white" />
              </button>
              <span className="w-8 text-center font-medium text-white">
                {adults}
              </span>
              <button
                type="button"
                onClick={() => incrementCounter(setAdults, adults)}
                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <Plus size={16} className="text-gray-600" />
              </button>
            </div>
          </div>

          {/* Children Section */}
          <div className="flex items-center justify-between">
            <span className="text-white font-medium">Children</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleRemoveChild}
                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <Minus size={16} className="text-gray-600" />
              </button>
              <span className="w-8 text-center font-medium text-white">
                {childrenAges.length}
              </span>
              <button
                type="button"
                onClick={handleAddChild}
                className="w-8 h-8 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <Plus size={16} className="text-gray-600" />
              </button>
            </div>
          </div>
          {/* Children Age Dropdowns */}
          {childrenAges.map((age, idx) => (
            <div className="relative mt-2" key={idx}>
              <select
                value={age}
                onChange={(e) => handleChildAgeChange(idx, e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md appearance-none bg-gray-200 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Age needed">Age needed</option>
                <option value="0">0 years</option>
                <option value="1">01 years</option>
                <option value="2">02 years</option>
                <option value="3">03 years</option>
                <option value="4">04 years</option>
                <option value="5">05 years</option>
                <option value="6">06 years</option>
                <option value="7">07 years</option>
                <option value="8">08 years</option>
                <option value="9">09 years</option>
                <option value="10">10 years</option>
                <option value="11">11 years</option>
                <option value="12">12 years</option>
                <option value="13">13 years</option>
                <option value="14">14 years</option>
                <option value="15">15 years</option>
                <option value="16">16 years</option>
                <option value="17">17 years</option>
              </select>
              <ChevronDown
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
                size={16}
              />
            </div>
          ))}
          {/* Description Text */}

          {/* Done Button */}
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="w-full bg-blue-600 text-white py-3 rounded-md font-medium hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
};

const Form = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const selectedPlace = location.state?.place;
  
  const [selectedCountry, setSelectedCountry] = useState({
    value: "LK",
    label: "Sri Lanka",
    code: "+94",
    flag: "https://flagcdn.com/w40/lk.png",
  });
  const [phoneNumber, setPhoneNumber] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [price, setPrice] = useState(selectedPlace?.price || "");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    specialRequests: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Add state for adults, childrenAges to Form and pass them to HotelBookingForm
  const [adults, setAdults] = useState(0);
  const [childrenAges, setChildrenAges] = useState([]);

  // Handle scroll to top on mount and before reload
  useEffect(() => {
    // Function to scroll to top
    const scrollToTop = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    // Scroll to top on mount
    scrollToTop();

    // Handle before unload
    const handleBeforeUnload = () => {
      scrollToTop();
    };

    // Add event listeners
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('load', scrollToTop);

    // Cleanup
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('load', scrollToTop);
    };
  }, []);

  useEffect(() => {
    if (!selectedPlace) {
      setLoading(true);
      fetch(`${BackendUrl}/api/places/${id}/`)
        .then((res) => {
          if (!res.ok) throw new Error("Not found");
          return res.json();
        })
        .then((data) => {
          setPrice(data.price);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [id, selectedPlace]);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    // Validate form data
    if (!formData.fullName || !formData.email || !arrivalDate || !phoneNumber || adults === 0) {
      setError("Please fill in all required fields");
      setLoading(false);
      return;
    }

    const bookingData = {
      user_name: formData.fullName,
      email: formData.email,
      phone: `${selectedCountry.code}${phoneNumber}`,
      place: id,
      arrival_date: arrivalDate,
      price: totalPrice,
      adults: adults,
      children: childrenAges.length,
      children_ages: childrenAges, // <-- Add this line
      description: formData.specialRequests
    };

    try {
      const response = await fetch(`${BackendUrl}/api/bookings/create/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create booking');
      }

      setSuccess(true);
      // Reset form
      setFormData({
        fullName: "",
        email: "",
        specialRequests: ""
      });
      setArrivalDate("");
      setPhoneNumber("");
      setAdults(0);
      setChildrenAges([]);
      // Redirect to home after a short delay
      setTimeout(() => {
        navigate("/Service");
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Calculate total adults, total children, and total price
  const totalAdults = adults;
  const totalChildren = childrenAges.length;
  const freeChildren = childrenAges.filter(
    (age) => Number(age) >= 0 && Number(age) <= 5
  ).length;
  const halfPriceChildren = childrenAges.filter(
    (age) => Number(age) > 5 && Number(age) <= 12
  ).length;
  const fullPriceChildren = childrenAges.filter(
    (age) => Number(age) > 12 && Number(age) <= 17
  ).length;

  // Calculate total price with detailed breakdown
  const basePrice = Number(price) || 0;
  const adultsTotal = totalAdults * basePrice;
  const halfPriceChildrenTotal = halfPriceChildren * (basePrice / 2);
  const fullPriceChildrenTotal = fullPriceChildren * basePrice;
  const totalPrice = adultsTotal + halfPriceChildrenTotal + fullPriceChildrenTotal;

  return (
    <div className="pt-28 p-4 sm:p-8 md:p-12 lg:p-20">
      {/* Add pt-28 to push content below a fixed navbar */}
      {/* Selected Place Details Section */}
      {selectedPlace && (
        <div className="max-w-4xl mx-auto mb-8 bg-gray-700 rounded-lg overflow-hidden shadow-lg">
          <div className="relative h-48 sm:h-56 md:h-64">
            <img
              src={selectedPlace.main_image ? `${BackendUrl}${selectedPlace.main_image}` : "/placeholder.svg"}
              alt={selectedPlace.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-white">
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">{selectedPlace.title}</h1>
              {selectedPlace.package_title && (
                <p className="text-lg sm:text-xl text-blue-300 mb-2">{selectedPlace.package_title}</p>
              )}
              <div className="flex flex-wrap items-center space-x-2 sm:space-x-4">
                <span className="bg-blue-600 px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm">
                  {selectedPlace.place_type}
                </span>
                <span className="text-xl sm:text-2xl font-bold">${selectedPlace.price}</span>
              </div>
            </div>
          </div>
          <div className="p-4 sm:p-6 bg-gray-800">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white mb-2">About This Place</h3>
                <p className="text-gray-300 text-sm sm:text-base">{selectedPlace.about_place}</p>
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white mb-2">Tour Highlights</h3>
                <p className="text-gray-300 text-sm sm:text-base">{selectedPlace.tour_highlights}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Booking Form Section */}
      <section className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8 bg-gray-700 rounded-md shadow-md dark:bg-gray-800">
        <h2 className="text-xl sm:text-2xl font-bold text-white mb-6">
          Complete Your Booking
        </h2>
        {error && (
          <div className="mb-4 p-4 text-red-700 bg-red-100 rounded-lg text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 text-green-800 bg-green-200 rounded-lg text-lg font-semibold flex items-center justify-center">
            <span role="img" aria-label="check">✅</span>&nbsp;Your order is placed successfully!
          </div>
        )}
        <form onSubmit={handleSubmit} className="bg-gray-700 p-0 sm:p-6 rounded-lg">
          {/* Insert HotelBookingForm here */}
          <HotelBookingForm
            adults={adults}
            setAdults={setAdults}
            childrenAges={childrenAges}
            setChildrenAges={setChildrenAges}
          />

          {/* Replace date range with single arrival date */}
          <div className="mt-4">
            <label className="text-white block mb-2 text-sm font-medium" htmlFor="arrival-date">
              Arrival Date
            </label>
            <input
              id="arrival-date"
              type="date"
              value={arrivalDate}
              onChange={(e) => setArrivalDate(e.target.value)}
              className="w-full bg-gray-700 text-white text-sm rounded-xl p-3 focus:outline-none shadow-lg hover:shadow-xl transition-all duration-300 placeholder-gray-300"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-6 mt-4 sm:grid-cols-2">
            <div>
              <label className="text-white text-sm" htmlFor="fullName">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={formData.fullName}
                onChange={handleInputChange}
                className="block w-full px-3 py-2 mt-2 text-white bg-gray-600 border border-gray-500 rounded-md focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                required
              />
            </div>

            <div>
              <label className="text-white text-sm" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                className="block w-full px-3 py-2 mt-2 text-white bg-gray-600 border border-gray-500 rounded-md focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                required
              />
            </div>

            <div>
              <label className="text-white text-sm" htmlFor="phone">
                Phone Number
              </label>
              <div className="flex mt-2">
                 <div className="w-48">
                                     <Select
                    options={countryOptions}
                    value={selectedCountry}
                    onChange={(option) => setSelectedCountry(option)}
                    isSearchable
                    placeholder="Search country..."
                    noOptionsMessage={() => "No countries found"}
                    components={{
                      SingleValue: customSingleValue,
                      Option: customOption,
                    }}
                    styles={customStyles}
                    className="text-sm"
                  />
                 </div>
                <input
                  id="phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                   className="block w-96 px-3 py-2 text-white bg-gray-600 border border-gray-500 rounded-r-md focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="Enter phone number"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-white text-sm" htmlFor="specialRequests">
                Special Requests
              </label>
              <textarea
                id="specialRequests"
                value={formData.specialRequests}
                onChange={handleInputChange}
                className="block w-full px-3 py-2 mt-2 text-white bg-gray-600 border border-gray-500 rounded-md focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                rows="3"
              ></textarea>
            </div>
          </div>

          <div className="mt-6 space-y-2 text-white">
            <h2 className="text-lg sm:text-xl font-semibold mb-4">Price Breakdown</h2>
            
            <div className="flex justify-between items-center text-sm">
              <span>Base Price per Person:</span>
              <span>${basePrice}</span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span>Adults ({totalAdults}):</span>
              <span>${adultsTotal}</span>
            </div>

            {halfPriceChildren > 0 && (
              <div className="flex justify-between items-center text-sm">
                <span>Children Half Price ({halfPriceChildren}):</span>
                <span>${halfPriceChildrenTotal}</span>
              </div>
            )}

            {fullPriceChildren > 0 && (
              <div className="flex justify-between items-center text-sm">
                <span>Children Full Price ({fullPriceChildren}):</span>
                <span>${fullPriceChildrenTotal}</span>
              </div>
            )}

            {freeChildren > 0 && (
              <div className="flex justify-between items-center text-green-400 text-sm">
                <span>Free Children ({freeChildren}):</span>
                <span>Free</span>
              </div>
            )}

            <div className="border-t border-gray-600 pt-2 mt-2">
              <div className="flex justify-between items-center font-bold text-base sm:text-lg">
                <span>Total Price:</span>
                <span>${totalPrice}</span>
              </div>
            </div>

            <p className="text-[11px] sm:text-[12px] text-gray-400 mt-2">
              Note: Children 0-5 years are free, 6-12 years are half price, 13-17 years are full price
            </p>
          </div>

          <div className="flex justify-end mt-6">
            <button
              type="submit"
              disabled={loading}
              className={`px-4 sm:px-6 py-2 leading-5 text-white transition-colors duration-200 transform bg-blue-500 rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                loading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {loading ? 'Creating Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default Form;

// There is no usage of `activeClassName` in this file.
// The warning is coming from a <NavLink> or <Link> component in your Navbar or another component.
// To fix this, in your Navbar (or wherever you use NavLink), replace:
//   <NavLink to="/somewhere" activeClassName="active">...</NavLink>
// with (for React Router v6+):
//   <NavLink to="/somewhere" className={({ isActive }) => isActive ? "active" : ""}>...</NavLink>
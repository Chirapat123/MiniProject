import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';

function Map() {
 
  const points = [
    { name: "กรุงเทพมหานคร", lat: 13.7563, lng: 100.5018 },
  { name: "เชียงใหม่", lat: 18.7883, lng: 98.9853 },
  { name: "ขอนแก่น", lat: 16.4419, lng: 102.8360 },
  { name: "นครราชสีมา", lat: 14.9799, lng: 102.0977 },
  { name: "ภูเก็ต", lat: 7.8804, lng: 98.3923 },
  { name: "สงขลา", lat: 7.1897, lng: 100.5951 },
  { name: "ชลบุรี", lat: 13.3611, lng: 100.9847 },
  { name: "สุราษฎร์ธานี", lat: 9.1382, lng: 99.3215 },
  { name: "อุบลราชธานี", lat: 15.2286, lng: 104.8564 },
  ].sort((a, b) => a.name.localeCompare(b.name, 'th'));
  
  const [selectedProvince, setSelectedProvince] = useState('');
  const [positions, setPositions] = useState([]); 
  const [selectedTypes, setSelectedTypes] = useState(['']);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [loading, setLoading] = useState(false);

    const handleSelectProvince = async (name) => {
    setSelectedProvince(name);
    if (!name) return;
    const p = points.find((x) => x.name === name);
    if (!p) return;
    if (p) {
      setPositions((prev) => [...prev, { name: p.name, lat: p.lat, lng: p.lng }]);
    }

     if (selectedTypes.length === 0) return;
    setLoading(true);
    try {
    const places = await fetchNearbyPlaces(p.lat, p.lng, selectedTypes, 5000); 
    console.log(`เจอสถานที่ ${places.length} แห่ง สำหรับ ${name}`); 
    setNearbyPlaces(places);
  } catch (err) {
    console.error('ดึงสถานที่ใกล้เคียงไม่สำเร็จ:', err);
    alert('ดึงข้อมูลสถานที่ใกล้เคียงไม่สำเร็จ ลองใหม่อีกครั้ง'); 
  } finally {
    setLoading(false);
  }
  };

  const nearbyIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet-color-markers@1.0.0/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

async function fetchNearbyPlaces(lat, lng, types, radius = 3000) {
  const amenityFilter = types.map((t) => `nwr["amenity"="${t}"](around:${radius},${lat},${lng});`).join('\n');
  const query = `[out:json][timeout:25];(${amenityFilter});out body 100;`;
  

  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: query,
  });
  const data = await res.json();

  return data.elements.map((el) => ({
    lat: el.lat,
    lng: el.lon,
    name: el.tags?.name || 'ไม่ระบุชื่อ',
    type: el.tags?.amenity,
  }));
}

const placeTypes = [
  { key: 'restaurant', label: 'ร้านอาหาร' },
  { key: 'fuel', label: 'ปั๊มน้ำมัน' },
  { key: 'hospital', label: 'โรงพยาบาล' },
  { key: 'school', label: 'โรงเรียน' },
  { key: 'bank', label: 'ธนาคาร' },
  { key: 'pharmacy', label: 'ร้านขายยา' },
];

 const toggleType = (key) => {
    setSelectedTypes((prev) =>
      prev.includes(key) ? prev.filter((t) => t !== key) : [...prev, key]
    );
  };


  return (
    <>
    <div style={{
        padding: '10px 14px', background: '#1e293b', color: 'white',
        display: 'flex', alignItems: 'center', gap: 10
      }}>
      <label>เลือกจังหวัด:</label>
        <select value={selectedProvince} onChange={(e) => handleSelectProvince(e.target.value)}>
          <option value="">-- เลือกจังหวัด --</option>
          {points.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
        </select>
        <button onClick={() => {setPositions([]); setNearbyPlaces([]);}}>ล้างมุดทั้งหมด</button>
      </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span>ประเภทสถานที่:</span>
          {placeTypes.map((t) => (
            <label key={t.key} style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
              <input
                type="checkbox"
                checked={selectedTypes.includes(t.key)}
                onChange={() => toggleType(t.key)}
              />
              {t.label}
            </label>
          ))}
        </div>

        {loading && <span style={{ fontSize: 13, color: '#94a3b8' }}>กำลังค้นหา...</span>}
        {!loading && nearbyPlaces.length > 0 && (
          <span style={{ fontSize: 13, color: '#94a3b8' }}>พบ {nearbyPlaces.length} แห่ง</span>
        )}

      
    <MapContainer
      center={[13.7563, 100.5018]} //เซ็นแผนที่
      zoom={6}
      style={{
        height: "1000px",
        width: "100%",
      }}
    >
      {/* {แผนที่} */}
      <TileLayer attribution="&copy; OpenStreetMap contributors"url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
      
      {positions.map((data, index) => (
        <div key={index}>
        <Marker position={[data.lat, data.lng]} >
          <Popup> {data.name} </Popup>
        </Marker>
        <Circle
        center={[data.lat, data.lng]}
        radius={5000} // เมตร ปรับตามต้องการ
        pathOptions={{ color: 'red', fillColor: '#f03', fillOpacity: 0.15 }}
      />
        </div>
      ))}

       {nearbyPlaces.map((place, i) => (
          <Marker key={`nearby-${i}`} position={[place.lat, place.lng]} icon={nearbyIcon}>
            <Popup>
              {place.name} <br />
              <small>({place.type})</small>
            </Popup>
          </Marker>
        ))}

    </MapContainer>
    </>
  );
}

export default Map;

const GROUPS = [
  { id: "networking", name: "Networking & Wireless", subtitle: "Switches, routers, wireless access and network security.", brands: ["Aruba", "Cisco", "D-Link", "Fortinet", "MikroTik", "Ruckus", "Teltonika", "TP-Link", "Ubiquiti"] },
  { id: "cabling", name: "Cabling & Fibre", subtitle: "Copper cabling, fibre optics and infrastructure accessories.", brands: ["Belden", "Cable Energizer", "CommScope", "Corning/3M", "Datacom", "Dconnect", "Excel", "ExTell", "Gulf Star", "Kuwes", "Legrand", "Leviton", "Metacom", "Molex", "Nexans", "Norden", "Opterna", "Optronics", "Panduit", "R&M", "Ramcro", "Schneider Electric", "Techlogiks"] },
  { id: "computing", name: "Computers & Storage", subtitle: "Business computers, NAS, drives, memory and peripherals.", brands: ["Crucial", "HP", "Kingston", "LAP", "Lenovo", "Logitech", "Mowsil", "Philips", "QNAP", "Seagate", "Synology", "Toshiba", "Wacom", "Western Digital"] },
  { id: "power", name: "Power & UPS", subtitle: "Power protection and backup equipment for IT infrastructure.", brands: ["APC", "Eaton"] },
  { id: "communications", name: "Security & Communications", subtitle: "Surveillance, IP telephony and collaboration equipment.", brands: ["Avaya", "Dahua", "Fanvil", "Grandstream", "Hikvision", "Yealink", "Yeastar"] },
];

export function groupBrands(brands) {
  const remaining = new Map(brands.filter((brand) => brand.name.toLowerCase() !== "generic").map((brand) => [brand.name.toLowerCase(), brand]));
  const sort = (items) => items.sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true }));
  const groups = GROUPS.map((group) => {
    const items = group.brands.map((name) => remaining.get(name.toLowerCase())).filter(Boolean);
    items.forEach((brand) => remaining.delete(brand.name.toLowerCase()));
    return { ...group, brands: sort(items) };
  }).filter((group) => group.brands.length);
  if (remaining.size) groups.push({ id: "other", name: "Other Brands", subtitle: "Additional brands in our product catalogue.", brands: sort([...remaining.values()]) });
  return groups;
}

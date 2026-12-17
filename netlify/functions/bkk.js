export default async () => {
  const key = process.env.BKK_API_KEY;
  const url = `https://futar.bkk.hu/api/query/v1/ws/otp/api/where/arrivals-and-departures-for-stop.json?stopId=BKK_F00172&onlyDepartures=true&minutesBefore=0&minutesAfter=20&includeTrip=true&key=${key}`;
  
  const res = await fetch(url);
  const data = await res.json();
  
  const items = (data.data?.entry?.stopTimes || [])
    .map(st => ({
      route: st.tripId?.split('_')[1] || '?',
      minutes: Math.round(((st.predictedDepartureTime || st.departureTime) * 1000 - Date.now()) / 60000),
      agency: st.tripId?.startsWith('BKK') ? 'BKK' : 'Volán'
    }))
    .filter(x => x.minutes >= 0 && x.minutes <= 20)
    .sort((a, b) => a.minutes - b.minutes)
    .slice(0, 8);
  
  return new Response(JSON.stringify({ updated: Date.now(), items }), {
    headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }
  });
}

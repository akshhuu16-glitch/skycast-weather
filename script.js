const form=document.querySelector('#searchForm');
const input=document.querySelector('#city');
const statusEl=document.querySelector('#status');
const currentEl=document.querySelector('#current');
const forecastSection=document.querySelector('#forecastSection');
const forecastEl=document.querySelector('#forecast');
const searchButton=form.querySelector('button');
const codes={0:['Clear sky','☀️'],1:['Mainly clear','🌤️'],2:['Partly cloudy','⛅'],3:['Overcast','☁️'],45:['Fog','🌫️'],48:['Fog','🌫️'],51:['Drizzle','🌦️'],53:['Drizzle','🌦️'],55:['Drizzle','🌧️'],56:['Freezing drizzle','🌧️'],57:['Freezing drizzle','🌧️'],61:['Light rain','🌧️'],63:['Rain','🌧️'],65:['Heavy rain','🌧️'],66:['Freezing rain','🌧️'],67:['Freezing rain','🌧️'],71:['Light snow','🌨️'],73:['Snow','❄️'],75:['Heavy snow','❄️'],77:['Snow grains','❄️'],80:['Rain showers','🌦️'],81:['Rain showers','🌧️'],82:['Heavy showers','⛈️'],85:['Snow showers','🌨️'],86:['Snow showers','❄️'],95:['Thunderstorm','⛈️'],96:['Thunderstorm','⛈️'],99:['Thunderstorm','⛈️']};
function weather(code){return codes[code]||['Weather unavailable','🌡️'];}
function put(id,text){document.getElementById(id).textContent=text;}
function dayLabel(iso){const [y,m,d]=iso.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'});}
async function getJSON(url){const response=await fetch(url);if(!response.ok)throw new Error('Weather service is unavailable. Try again.');return response.json();}
async function searchCity(city){searchButton.disabled=true;statusEl.textContent='Finding weather for '+city+'...';try{
 const geo=await getJSON('https://geocoding-api.open-meteo.com/v1/search?'+new URLSearchParams({name:city,count:'1',language:'en',format:'json'}));
 if(!geo.results?.length)throw new Error('City not found. Check spelling and try again.');
 const place=geo.results[0];
 const params=new URLSearchParams({latitude:String(place.latitude),longitude:String(place.longitude),current:'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation',daily:'weather_code,temperature_2m_max,temperature_2m_min',timezone:'auto',forecast_days:'5'});
 const data=await getJSON('https://api.open-meteo.com/v1/forecast?'+params);
 if(!data.current||!data.daily)throw new Error('Weather data unavailable for this city.');
 const now=data.current;const [description,emoji]=weather(now.weather_code);
 put('location',[place.name,place.admin1,place.country].filter(Boolean).join(', '));
 put('date',new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}));
 put('icon',emoji);put('temp',Math.round(now.temperature_2m)+'°');put('condition',description);
 put('feels','Feels like '+Math.round(now.apparent_temperature)+'°C');
 put('humidity',Math.round(now.relative_humidity_2m)+'%');put('wind',Math.round(now.wind_speed_10m)+' km/h');put('rain',now.precipitation+' mm');
 forecastEl.replaceChildren();
 data.daily.time.forEach((date,i)=>{const [label,icon]=weather(data.daily.weather_code[i]);const card=document.createElement('article');card.className='day';const title=document.createElement('strong');title.textContent=dayLabel(date);const symbol=document.createElement('div');symbol.className='emoji';symbol.textContent=icon;const temps=document.createElement('div');temps.textContent=Math.round(data.daily.temperature_2m_max[i])+'° / '+Math.round(data.daily.temperature_2m_min[i])+'°';const detail=document.createElement('p');detail.textContent=label;card.append(title,symbol,temps,detail);forecastEl.append(card);});
 currentEl.hidden=false;forecastSection.hidden=false;statusEl.textContent='Updated forecast for '+place.name+'.';
 }catch(error){statusEl.textContent=error.message||'Something went wrong. Please try again.';}finally{searchButton.disabled=false;}}
form.addEventListener('submit',event=>{event.preventDefault();const city=input.value.trim();if(city.length<2){statusEl.textContent='Enter at least 2 characters.';return;}searchCity(city);});
searchCity('Bhopal');
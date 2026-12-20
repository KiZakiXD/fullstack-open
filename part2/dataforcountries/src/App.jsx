import { useState, useEffect } from 'react'
import axios from 'axios'

const Country = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const capital = country.capital ? country.capital[0] : null
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY

  useEffect(() => {
    if (!capital || !apiKey) {
      return
    }

    axios
      .get(
        `https://api.openweathermap.org/data/2.5/weather?q=${capital}&units=metric&appid=${apiKey}`
      )
      .then((response) => {
        setWeather(response.data)
      })
  }, [capital, apiKey])

  return (
    <div>
      <h1>{country.name.common}</h1>
      <p>capital {capital}</p>
      <p>area {country.area}</p>
      <h3>languages:</h3>
      <ul>
        {Object.values(country.languages || {}).map((language) => (
          <li key={language}>{language}</li>
        ))}
      </ul>
      <img src={country.flags.png} alt={`flag of ${country.name.common}`} />
      {capital && (
        <div>
          <h2>Weather in {capital}</h2>
          {weather ? (
            <div>
              <p>temperature {weather.main.temp} Celcius</p>
              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                alt={weather.weather[0].description}
              />
              <p>wind {weather.wind.speed} m/s</p>
            </div>
          ) : (
            <p>weather data not available</p>
          )}
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then((response) => {
        setCountries(response.data)
      })
  }, [])

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
    setSelected(null)
  }

  const filtered = countries.filter((country) =>
    country.name.common.toLowerCase().includes(filter.toLowerCase())
  )

  let content = null

  if (selected) {
    content = <Country country={selected} />
  } else if (filter && filtered.length > 10) {
    content = <p>Too many matches, specify another filter</p>
  } else if (filtered.length === 1) {
    content = <Country country={filtered[0]} />
  } else if (filter) {
    content = (
      <div>
        {filtered.map((country) => (
          <p key={country.cca3}>
            {country.name.common}{' '}
            <button onClick={() => setSelected(country)}>show</button>
          </p>
        ))}
      </div>
    )
  }

  return (
    <div>
      find countries <input value={filter} onChange={handleFilterChange} />
      {content}
    </div>
  )
}

export default App

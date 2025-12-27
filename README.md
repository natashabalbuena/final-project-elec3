# Final Project ELEC3

## Project Type
Solo project

## Project Overview
This repository contains four web applications built as part of a solo student project for ELEC3. Each app demonstrates the use of HTML, CSS, and JavaScript, and integrates with public APIs where applicable. The applications are:

- Calculator
- Stopwatch
- The Cocktail DB
- Weather API

## Main Features
- **Calculator**: Perform basic arithmetic operations with a user-friendly interface.
- **Stopwatch**: Start, stop, and reset a digital stopwatch with lap functionality.
- **The Cocktail DB**: Search for cocktail recipes using TheCocktailDB API and view details.
- **Weather API**: Get current weather information for any city using the OpenWeatherMap API.

## APIs Used
### The Cocktail DB
- **API Name**: TheCocktailDB
- **Base URL**: https://www.thecocktaildb.com/api/json/v1/1/
- **Endpoints**:
  - `/search.php?s={cocktail_name}`: Search for cocktails by name
  - `/lookup.php?i={cocktail_id}`: Get full cocktail details by ID
- **Parameters**:
  - `s`: Cocktail name (string)
  - `i`: Cocktail ID (integer)
- **Authentication**: No authentication required

### OpenWeatherMap
- **API Name**: OpenWeatherMap
- **Base URL**: https://api.openweathermap.org/data/2.5/
- **Endpoints**:
  - `/weather?q={city_name}&appid={API_key}`: Get current weather by city name
- **Parameters**:
  - `q`: City name (string)
  - `appid`: API key (string)
- **Authentication**: Requires free API key (register at https://openweathermap.org/)

## Technologies Used
- HTML5
- CSS3
- JavaScript (ES6)

## Getting Started

### 1. Clone or Download the Repository

```
git clone [REPO_URL]
```
Or download the ZIP file and extract it.

### 2. Run the Project Locally

1. Open the desired app folder (e.g., `calculator`, `weather-api`).
2. Open `index.html` in your web browser.
3. For API-based apps (The Cocktail DB, Weather API):
   - For Weather API, obtain a free API key from [OpenWeatherMap](https://openweathermap.org/) and add it to the code as instructed in `script.js`.

## Credits / API Attribution
- [TheCocktailDB](https://www.thecocktaildb.com/) for cocktail data
- [OpenWeatherMap](https://openweathermap.org/) for weather data

---


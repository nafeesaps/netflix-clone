from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import requests
import os
from dotenv import load_dotenv

# Load the API key from .env
load_dotenv()
OMDB_API_KEY = os.getenv("OMDB_API_KEY")
OMDB_BASE_URL = "http://www.omdbapi.com/"

# Create the FastAPI app
app = FastAPI()

# Allow our future React frontend (running on a different port) to talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # we'll tighten this later
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Netflix clone backend is running!"}

@app.get("/api/movie/{title}")
def get_movie(title: str):
    response = requests.get(OMDB_BASE_URL, params={
        "apikey": OMDB_API_KEY,
        "t": title
    })
    return response.json()
@app.get("/api/search/{query}")
def search_movies(query: str):
    response = requests.get(OMDB_BASE_URL, params={
        "apikey": OMDB_API_KEY,
        "s": query
    })
    return response.json()
@app.get("/api/details/{imdb_id}")
def get_movie_details(imdb_id: str):
    response = requests.get(OMDB_BASE_URL, params={
        "apikey": OMDB_API_KEY,
        "i": imdb_id
    })
    return response.json()
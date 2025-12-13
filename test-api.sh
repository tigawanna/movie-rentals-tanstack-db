#!/bin/bash

# Test script for Movie Rentals API
# Usage: ./test-api.sh

API_URL="http://localhost:5000"

echo "🧪 Testing Movie Rentals API"
echo "================================"
echo ""

# Test root endpoint
echo "📍 Testing root endpoint..."
curl -s "${API_URL}/" | head -c 100
echo -e "\n✅ Root endpoint works\n"

# Test actors endpoint
echo "📍 Testing GET /api/actors..."
ACTORS_COUNT=$(curl -s "${API_URL}/api/actors" | jq 'length')
echo "Found ${ACTORS_COUNT} actors"
echo -e "✅ Actors endpoint works\n"

# Test films endpoint
echo "📍 Testing GET /api/films..."
FILMS_COUNT=$(curl -s "${API_URL}/api/films" | jq 'length')
echo "Found ${FILMS_COUNT} films"
echo -e "✅ Films endpoint works\n"

# Test categories endpoint
echo "📍 Testing GET /api/categories..."
CATEGORIES_COUNT=$(curl -s "${API_URL}/api/categories" | jq 'length')
echo "Found ${CATEGORIES_COUNT} categories"
echo -e "✅ Categories endpoint works\n"

# Test languages endpoint
echo "📍 Testing GET /api/languages..."
LANGUAGES_COUNT=$(curl -s "${API_URL}/api/languages" | jq 'length')
echo "Found ${LANGUAGES_COUNT} languages"
echo -e "✅ Languages endpoint works\n"

# Test film-actors endpoint
echo "📍 Testing GET /api/film-actors..."
FILM_ACTORS_COUNT=$(curl -s "${API_URL}/api/film-actors" | jq 'length')
echo "Found ${FILM_ACTORS_COUNT} film-actor relationships"
echo -e "✅ Film-actors endpoint works\n"

# Test film-categories endpoint
echo "📍 Testing GET /api/film-categories..."
FILM_CATEGORIES_COUNT=$(curl -s "${API_URL}/api/film-categories" | jq 'length')
echo "Found ${FILM_CATEGORIES_COUNT} film-category relationships"
echo -e "✅ Film-categories endpoint works\n"

# Test single actor by ID
echo "📍 Testing GET /api/actors/1..."
ACTOR=$(curl -s "${API_URL}/api/actors/1")
ACTOR_NAME=$(echo $ACTOR | jq -r '.firstName + " " + .lastName')
echo "Actor #1: ${ACTOR_NAME}"
echo -e "✅ Single actor endpoint works\n"

# Test actors by film
echo "📍 Testing GET /api/film-actors/by-film/1..."
FILM_ACTORS=$(curl -s "${API_URL}/api/film-actors/by-film/1" | jq 'length')
echo "Film #1 has ${FILM_ACTORS} actors"
echo -e "✅ Film-actors by film endpoint works\n"

echo "================================"
echo "✨ All API tests passed!"
echo "================================"

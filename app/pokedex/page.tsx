'use client';

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { allCards } from "../lib/words";

type Pokemon = {
    pokemon_id : number,
    location: string,
}

type Card = {
    text : string,
    location : string,
    pokemon_id? : number
}



export default function Home() {

  const players = {
    0: "Mauricio",
    1: "Fluke"
  }

  const [owner, setOwner] = useState<undefined|string>(undefined)

    useEffect(() => {
        const owner = document.cookie
          .split("; ")
          .find(row => row.startsWith("owner="))
          ?.split("=")[1];

          setOwner(owner)
      
        if (owner === undefined || owner === null) {
          // Redirect if owner cookie is not set
          window.location.href = "/choose_player";
        }
      }, []);


  const cardColors = [
    [255,231,195], // yellow 
    [223, 232, 255],  // purple 
    [213, 233, 247], // blue
    [241, 220, 229], // pink
    [220, 241, 227] // green
  ]
  


  const [cardsWithPokemon, setCardsWithPokemon] = useState<Card[]>([])
  const [pokemons, setPokemons] = useState<Pokemon[]>([])
  const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchPokemons() {
            const owner = document.cookie
            .split("; ")
            .find(row => row.startsWith("owner="))
            ?.split("=")[1];

            console.log(owner)

        try {
            const res = await fetch("/api/get_pokemons", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                owner: parseInt(owner, 10), // reemplazá con la variable que tengas de owner
            }),
            });
    
            if (!res.ok) throw new Error("Error fetching pokemons");
    
            const data: Pokemon[] = await res.json();
            setPokemons(data);
            setLoading(false)
        } catch (error) {
            console.error(error);
            setLoading(false)
        }
        }
    
        fetchPokemons();
    }, []);

  useEffect(() => {
      setCardsWithPokemon(allCards.map(card => {
        // Buscar el Pokémon que coincida con la location
        const matchingPokemon = pokemons.find(p => p.location === card.location);
      
        return {
          ...card,
          pokemon_id: matchingPokemon ? matchingPokemon.pokemon_id : null, // agrega el id o null
        };
        }
        )
      )
  },[pokemons])

if (loading) {
  return (
    <main className="min-h-screen bg-gray-100 p-6 flex flex-col items-center gap-6">
    Loading...
    </main>
  )
} else {
  return (
<main className="min-h-screen bg-gray-100 p-6 flex flex-col items-center gap-6">


      {/* Player banner */}
      <div className="w-md bg-white-200 text-black text-center py-1 rounded-b-xl">
        <p className="text-lg font-bold">ありがとう {players[owner]}</p>
        <button
          onClick={() => (window.location.href = "/choose_player")}
          className="bg-gray-200 hover:bg-gray-300 text-black px-6 py-1 rounded-xl transition"
        >
          Change Player
        </button>
      </div>


    <div className="flex flex-wrap justify-center gap-6">
        {cardsWithPokemon.map((card, index) => {
          const [r, g, b] = cardColors[index % cardColors.length];

          return (

        <div
            key={index}
            className="relative bg-white rounded-xl shadow-md p-6 w-72 h-72 flex items-center justify-center overflow-hidden"
            style={card.pokemon_id ? { backgroundColor: `rgb(${r}, ${g}, ${b})` } : {}}
        >
            {/* Texto centrado */}
            <a
                href={`/play/${card.location}`}>
                <span className="text-center text-xl text-black font-semibold">{card.text}</span>
            </a>
            {
                card.pokemon_id ?
                    <div className="absolute bottom-2 right-2 w-24 h-24">
                    <a
                        href={`https://pokemondb.net/pokedex/${card.pokemon_id}`} // enlace a la página de Pokémon
                        target="_blank" // abrir en nueva pestaña
                        rel="noopener noreferrer" // seguridad al abrir en nueva pestaña
                        >
                            <Image
                                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${card.pokemon_id}.png`}
                                alt="Imagen"
                                width={120}
                                height={120}
                                className="object-contain"
                            />
                    </a>
                    
                    </div>
                : ""
            }
            
        </div>
        )
        }
      )
      
      }
    </div>
    </main>

  )
}
  ;
}

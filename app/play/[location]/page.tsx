'use client';
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Question = {
  id: number,
  japanese: string,
  romaji: string,
  english?: string,
}
import { allQuestions } from "../../lib/words";

export default function PlayPage() {
  const params = useParams();
  const location = params.location; 
  const words = typeof location === "string" ? allQuestions[location] : [];
  const [streak, setStreak] = useState(0);
  const [currentWord, setCurrentWord] = useState<Question|null>(null)
  const [usedWords, setUsedWords] = useState<Question[]>([])
  const [answerText, setAnswerText] = useState("");
  const [showingSolution, setShowingSolution] = useState(false);

  const [mode, setMode] = useState<"japanese"|"english"|"random">("japanese");
  const [currentMode, setCurrentMode] = useState<"japanese"|"english"|"random">("japanese");
  const [learningMode, setLearningMode] = useState<"true" | "false">("true");
  const [filter, setFilter] = useState<"all" | "flagged" | "range">("all");

  const [flaggedWords, setFlaggedWords] = useState<Question[]>([])

  const [showRomaji, setShowRomaji] = useState(true)
  const [showSolutionLearning, setShowSolutionLearning] = useState(true)

  const switchFlaggedWord = (word: Question) => {
    setFlaggedWords((prev) => {
      const exists = prev.some(w => w.id === word.id);
  
      if (exists) {
        if (flaggedWords.length !== 0){
          changeWord('previous')
        }
        return prev.filter(w => w.id !== word.id);
      } else {
        return [...prev, word];
      }
    });
  };

  useEffect(() => {
    if (flaggedWords.length === 0){
      setFilter('all')
    }
  }, [flaggedWords]);

  useEffect(() => {
    if (flaggedWords.length !== 0 && filter == 'flagged' && !flaggedWords.includes(currentWord)){
      changeWord('random')
    }
  }, [filter]);



  useEffect(() => {
    const owner = document.cookie
      .split("; ")
      .find(row => row.startsWith("owner="))
      ?.split("=")[1];
  
    if (owner === undefined || owner === null) {
      // Redirect if owner cookie is not set
      window.location.href = "/choose_player";
    }
  }, []);


  function goToCatchPokemon(location: string, owner: string) {
    // Crear un form temporal
    const form = document.createElement("form");
    form.method = "GET"; // o "POST" si querés enviar POST
    form.action = "/catch_pokemon";
  
    // Agregar el campo location
    const locationInput = document.createElement("input");
    locationInput.type = "hidden";
    locationInput.name = "location";
    locationInput.value = location;
    form.appendChild(locationInput);
  
    // Agregar el campo owner
    const ownerInput = document.createElement("input");
    ownerInput.type = "hidden";
    ownerInput.name = "owner";
    ownerInput.value = owner.toString();
    form.appendChild(ownerInput);
  
    // Agregar al body y enviar
    document.body.appendChild(form);
    form.submit();
  }

  useEffect(() => {
    if (mode === "random") {
      // Random entre "japanese" y "english"
      const options: ("japanese" | "english")[] = ["japanese", "english"];
      const randomIndex = Math.floor(Math.random() * options.length);
      setCurrentMode(options[randomIndex]);
    } else {
      setCurrentMode(mode);
    }
  }, [mode, streak]);
 
  useEffect(() => {
    if (streak == 0 && words){
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
    }
  },[streak])

  useEffect(() => {
    if (learningMode == "true"){
      setStreak(0)
    }
    setFilter('all')
  },[learningMode])

  useEffect(() => {
    setShowingSolution(false)
    const notUsedWords = words.filter(word => !usedWords.includes(word));
    if (!currentWord){
    setCurrentWord(notUsedWords[Math.floor(Math.random() * notUsedWords.length)]);
    }
  },[currentWord])

  useEffect(() => {
    
    const correctAnswer = currentMode === "japanese" ? currentWord?.english : currentWord?.japanese
    if (answerText.length == correctAnswer?.length){
      if (answerText.toLowerCase() === correctAnswer.toLowerCase()) {
        answer("correct")
      } else {
        alert(`Incorrect. It was ${currentWord?.japanese} : ${currentWord?.english}`)
        answer("incorrect")
      }
      setAnswerText("")
    }
  },
  [answerText])

  const answer = (type : "correct" | "incorrect") => {
    setShowingSolution(false)

    if (!words.length) return;
    let notUsedWords : Question[] = []

    if (type == 'incorrect'){
      setCurrentWord(words[Math.floor(Math.random() * words.length)]);
      console.log(currentWord)
      setUsedWords([])
      setStreak(0)
    }

    else {
      if (currentWord) {
        setUsedWords(prev => [...prev, currentWord]);
      }
    
      notUsedWords = words.filter(word => !usedWords.includes(word));

      setStreak((streak) => streak +1)
  
      if (notUsedWords.length == 0){
        // WON
        const owner = document.cookie
        .split("; ")
        .find(row => row.startsWith("owner="))
        ?.split("=")[1];

        console.log("You won")
        goToCatchPokemon(location as string, owner as string)
      }
    }
  
    const nextWord = notUsedWords.length > 0 
      ? notUsedWords[Math.floor(Math.random() * notUsedWords.length)]
      : null;
    setCurrentWord(nextWord);

    console.log(`Number of total words: ${words.length}`)
    console.log(`Number of used words: ${usedWords.length}`)
    console.log(`Number of notUsedWords words: ${notUsedWords.length}`)
  }

  const showSolution = () => {
    setShowingSolution(true)
  }

  const changeWord = (movement: "previous" | "next" | "first" | "last" | "random") => {
  
    if (!currentWord || !words.length) return;
  
    const wordsToUse = filter === 'flagged' ? flaggedWords : words

    let newWord: Question = currentWord;
    // find current index in the array
    const currentIndex = wordsToUse.findIndex((word) => word.id === currentWord.id);

    switch (movement) {
      case "previous": {
        const prevIndex = currentIndex - 1;
        if (prevIndex >= 0) {
          newWord = wordsToUse[prevIndex];
        }
        break;
      }
      case "next": {
        const nextIndex = currentIndex + 1;
        if (nextIndex < wordsToUse.length) {
          newWord = wordsToUse[nextIndex];
        }
        break;
      }
      case "first": {
        newWord = wordsToUse[0];
        break;
      }
      case "last": {
        newWord = wordsToUse[wordsToUse.length - 1];
        break;
      }
      case "random": {
        newWord = wordsToUse[Math.floor(Math.random() * wordsToUse.length)];
        break;
      }
    }

  setCurrentWord(newWord);
};
  
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case " ": // Spacebar
          event.preventDefault(); // Prevents scrolling
          changeWord("random");
          break;
        case "ArrowLeft":
          changeWord("previous");
          break;
        case "ArrowRight":
          changeWord("next");
          break;
        case "ArrowUp":
          changeWord("first");
          break;
        case "ArrowDown":
          changeWord("last");
          break;
        case "Enter":
          setShowSolutionLearning(prev => !prev);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentWord, words]); // dependencies
  

  if (words)
  return (
<main className="flex items-center justify-center min-h-screen bg-gray-100 p-6">
    {/* MODE */}
  <div className="absolute top-6 left-6 text-black">
    <select
      value={mode}
      onChange={(e) => setMode(e.target.value as "japanese" | "english" | "random" )}
      className="bg-white border border-gray-300 rounded-xl p-2 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
    >
      {learningMode == 'false' ? <option value="random">Random</option> : ""}
      <option value="japanese">Japanese</option>
      <option value="english">English</option>
    </select>
  </div>

{/* Filter */}
{ learningMode == 'true' ?
    <div className="absolute top-18 left-6 text-black">
      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value as "all" | "flagged" | "range" )}
        className="bg-white border border-gray-300 rounded-xl p-2 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
      >
        <option value="all">All</option>
        {flaggedWords.length ? <option value="flagged">Flagged</option> : ''}
        {/* <option value="range">Range</option> */}
      </select>
    </div>
    : ""
}

  <div className="absolute top-6 text-black z-1">
  <a
    href="/pokedex"
    className="bg-white text-black font-semibold p-2 rounded-xl shadow hover:bg-gray-100 transition"
  >
    ← Back
  </a>
</div>
  <div className="absolute top-6 right-6 text-black">
    <select
      value={learningMode}
      onChange={(e) => setLearningMode(e.target.value as "true" | "false")}
      className="bg-white border border-gray-300 rounded-xl p-2 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
    >
      <option value="true">Learning</option>
      <option value="false">Quiz</option>
    </select>
  </div>

  {/* Main card */}
    {currentWord && (
  <div 
  className={`question-card z-100 rounded-2xl shadow-2xl p-10 w-full max-w-md text-center flex flex-col items-center gap-6 relative 
    ${flaggedWords.includes(currentWord) && learningMode == 'true' ? "bg-red-200" : "bg-white"}`}>

    {learningMode =='false' ? 
    <>
      <p className="p-0 text-xs font-black break-words mb-2 z-100 absolute top-1 left-1"
        style={{ maxWidth: "1ch" }}
      >{"⭐".repeat(Math.min(streak, 25))}</p>
      <h2 className="text-2xl font-bold text-gray-700">
        Streak: {streak}/{words.length}
        </h2> 
        <p className="p-0 text-xs font-black break-words mb-2 z-100 absolute top-1 right-3"
        style={{ maxWidth: "1ch" }}
      >{"⭐".repeat(Math.max(0, Math.min(streak - 25, 25)))}</p>
    </>
    
    : '' }
    
        {learningMode == 'true' ?
          <button className="absolute top-3 right-3 text-black text-xl"
          onClick={() => switchFlaggedWord(currentWord)}
          >
            {flaggedWords.includes(currentWord) && learningMode == 'true' ? '🚩' : '🏳️'}
          </button>
        : ""}
        <div className="bg-indigo-50 rounded-xl p-6 w-full flex flex-col items-center gap-4">


        <h3 className="text-xl font-semibold text-black">ID: {currentWord.id}</h3>

        {/* Main word */}
        <p className="text-8xl font-bold text-black">{currentMode === "japanese" ? currentWord.japanese : currentWord.english }</p>

        {/* Romaji */}
        {showRomaji && currentMode == 'japanese' && <p className="text-2xl font-bold text-black">{currentWord.romaji}</p> }  

        {/* Solution */}
        {showingSolution || (learningMode == "true" && showSolutionLearning) ? <p className="text-5xl font-bold text-black">
          {currentMode !== "japanese" ? currentWord.japanese : currentWord.english }</p> : ""}

        {/* Romaji */}
        {showRomaji && currentMode == 'english' && 
        (showingSolution || (showSolutionLearning && learningMode == "true")) 
        && <p className="text-2xl font-bold text-black">{currentWord.romaji}</p> }  

      </div>

    {/* Input para la respuesta */}
    {
      currentMode === "japanese" && learningMode == "false" ? 
      <input
      autoFocus
      type="text"
      placeholder="Escribe tu respuesta..."
      value={answerText} // necesitas estado para esto
      onChange={(e) => setAnswerText(e.target.value)}
      className="w-full border-2 border-gray-300 rounded-xl p-3 text-lg focus:outline-none focus:border-indigo-500 transition"
      />
      : ""
    }
    

    <div className="flex gap-4 w-full justify-center mt-4">
      {!showingSolution  && learningMode === "false" ?
      <button
      onClick={() => showSolution()}
      className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition"
      >
        Solution
      </button> : ""
    }
    {showingSolution && learningMode === "false" ?
    <>
      <button
        onClick={() => answer("correct")}
        className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-xl transition"
        >
        Correct
      </button>
      <button
        onClick={() => answer("incorrect")}
        className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-xl transition"
        >
        Incorrect
      </button></> : ""
  }
    {/* Arrows */}
      {learningMode == "true" ?
      <div className="flex flex-col gap-5">
      <div className="flex gap-4 justify-center">
        <button
          onClick={() => changeWord("first")}
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition"
          >
          {"<<"}
        </button>
        <button
          onClick={() => changeWord("previous")}
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition"
          >
          {"<"}
        </button>
        <button
          onClick={() => changeWord("random")}
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition"
          >
          {"?"}
        </button>
        <button
          onClick={() => changeWord("next")}
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition"
          >
          {">"}
        </button>
        <button
          onClick={() => changeWord("last")}
          className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-xl transition"
          >
          {">>"}
        </button>
      </div>

      <div className="flex justify-center gap-4">
        <button
            onClick={() => setShowRomaji(prev => !prev)}
            className="bg-gray-100 hover:bg-gray-200 text-black font-bold py-3 px-6 rounded-xl transition"
            >
            Romaji
          </button>

          <button
            onClick={() => setShowSolutionLearning(prev => !prev)}
            className="bg-gray-100 hover:bg-gray-200 text-black font-bold py-3 px-6 rounded-xl transition"
            >
            Solution
          </button>

          <button
            onClick={() => window.open(`https://jisho.org/search/${currentWord?.japanese}%20%23words`, "_blank")}
            className="bg-gray-100 hover:bg-gray-200 text-black font-bold py-3 px-6 rounded-xl transition"
            >
            Learn
          </button>

      </div>
      </div>

: 
       <div className="flex flex-col gap-5">
       <div className="flex justify-center gap-4">
       <button
           onClick={() => setShowRomaji(prev => !prev)}
           className="bg-gray-100 hover:bg-gray-200 text-black font-bold py-3 px-6 rounded-xl transition"
           >
           Romaji
         </button>
</div>
     </div>


    }

    </div>
  </div>
  )}
</main>

  );
  else {
    return (
      <div>
      Location not found
      </div>
    )
  }
}
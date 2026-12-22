/* =====================================================================
   Version 4: Hörrätsel (Spieluhr-Melodien) und die Familienrunde.
   Melodien: [Ton, Dauer in Vierteln]; "R" ist eine Pause. Alle Melodien
   sind gemeinfrei (Volkslieder, Klassik, alte Weihnachtslieder).
   ===================================================================== */
const MELODIES = {
  jingle: { bpm: 168, n: [["E4", 1], ["E4", 1], ["E4", 2], ["E4", 1], ["E4", 1], ["E4", 2], ["E4", 1], ["G4", 1], ["C4", 1.5], ["D4", 0.5], ["E4", 4], ["F4", 1], ["F4", 1], ["F4", 1.5], ["F4", 0.5], ["F4", 1], ["E4", 1], ["E4", 1], ["E4", 0.5], ["E4", 0.5], ["E4", 1], ["D4", 1], ["D4", 1], ["E4", 1], ["D4", 2], ["G4", 2]] },
  stille: { bpm: 104, n: [["G4", 0.75], ["A4", 0.25], ["G4", 0.5], ["E4", 1.5], ["G4", 0.75], ["A4", 0.25], ["G4", 0.5], ["E4", 1.5], ["D5", 1], ["D5", 0.5], ["B4", 1.5], ["C5", 1], ["C5", 0.5], ["G4", 1.5], ["A4", 1], ["A4", 0.5], ["C5", 0.75], ["B4", 0.25], ["A4", 0.5], ["G4", 0.75], ["A4", 0.25], ["G4", 0.5], ["E4", 1.5]] },
  wewish: { bpm: 152, n: [["G4", 1], ["C5", 1], ["C5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 0.5], ["A4", 1], ["A4", 1], ["A4", 1], ["D5", 1], ["D5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 1], ["G4", 1], ["G4", 1], ["E5", 1], ["E5", 0.5], ["F5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 1], ["A4", 1], ["G4", 0.5], ["G4", 0.5], ["A4", 1], ["D5", 1], ["B4", 1], ["C5", 2]] },
  deck: { bpm: 144, n: [["G4", 1.5], ["F4", 0.5], ["E4", 1], ["D4", 1], ["C4", 1], ["D4", 1], ["E4", 1], ["C4", 1], ["D4", 0.5], ["E4", 0.5], ["F4", 0.5], ["D4", 0.5], ["E4", 1.5], ["D4", 0.5], ["C4", 1], ["B3", 1], ["C4", 2]] },
  morgen: { bpm: 126, n: [["C4", 1], ["C4", 1], ["G4", 1], ["G4", 1], ["A4", 1], ["A4", 1], ["G4", 2], ["F4", 1], ["F4", 1], ["E4", 1], ["E4", 1], ["D4", 1], ["D4", 1], ["C4", 2]] },
  tannenbaum: { bpm: 112, n: [["G3", 1], ["C4", 0.75], ["C4", 0.25], ["C4", 1.5], ["D4", 0.5], ["E4", 0.75], ["E4", 0.25], ["E4", 1.5], ["E4", 0.5], ["D4", 0.5], ["E4", 0.5], ["F4", 1], ["B3", 1], ["D4", 1], ["C4", 2]] },
  joy: { bpm: 112, n: [["C5", 2], ["B4", 1.5], ["A4", 0.5], ["G4", 3], ["F4", 1], ["E4", 2], ["D4", 2], ["C4", 3], ["G4", 1], ["A4", 3], ["A4", 1], ["B4", 3], ["B4", 1], ["C5", 3]] },
  freude: { bpm: 132, n: [["E4", 1], ["E4", 1], ["F4", 1], ["G4", 1], ["G4", 1], ["F4", 1], ["E4", 1], ["D4", 1], ["C4", 1], ["C4", 1], ["D4", 1], ["E4", 1], ["E4", 1.5], ["D4", 0.5], ["D4", 2]] },
  elise: { bpm: 132, n: [["E5", 0.5], ["D#5", 0.5], ["E5", 0.5], ["D#5", 0.5], ["E5", 0.5], ["B4", 0.5], ["D5", 0.5], ["C5", 0.5], ["A4", 1], ["R", 0.5], ["C4", 0.5], ["E4", 0.5], ["A4", 0.5], ["B4", 1], ["R", 0.5], ["E4", 0.5], ["G#4", 0.5], ["B4", 0.5], ["C5", 1.5]] },
  tetris: { bpm: 150, n: [["E5", 1], ["B4", 0.5], ["C5", 0.5], ["D5", 1], ["C5", 0.5], ["B4", 0.5], ["A4", 1], ["A4", 0.5], ["C5", 0.5], ["E5", 1], ["D5", 0.5], ["C5", 0.5], ["B4", 1.5], ["C5", 0.5], ["D5", 1], ["E5", 1], ["C5", 1], ["A4", 1], ["A4", 2]] },
  birthday: { bpm: 120, n: [["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2], ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2]] },
  jakob: { bpm: 132, n: [["C4", 1], ["D4", 1], ["E4", 1], ["C4", 1], ["C4", 1], ["D4", 1], ["E4", 1], ["C4", 1], ["E4", 1], ["F4", 1], ["G4", 2], ["E4", 1], ["F4", 1], ["G4", 2]] },
  brahms: { bpm: 112, n: [["E4", 0.5], ["E4", 0.5], ["G4", 2], ["E4", 0.5], ["E4", 0.5], ["G4", 2], ["E4", 0.5], ["G4", 0.5], ["C5", 1], ["B4", 1.5], ["A4", 0.5], ["A4", 1], ["G4", 2]] },
  berg: { bpm: 138, n: [["A3", 0.5], ["B3", 0.5], ["C4", 0.5], ["D4", 0.5], ["E4", 0.5], ["C4", 0.5], ["E4", 1], ["D#4", 0.5], ["B3", 0.5], ["D#4", 1], ["D4", 0.5], ["A#3", 0.5], ["D4", 1], ["A3", 0.5], ["B3", 0.5], ["C4", 0.5], ["D4", 0.5], ["E4", 0.5], ["C4", 0.5], ["E4", 0.5], ["A4", 0.5], ["G4", 0.5], ["E4", 0.5], ["C4", 0.5], ["E4", 0.5], ["G4", 2]] },
  nacht: { bpm: 126, n: [["G4", 1], ["D4", 0.5], ["G4", 1], ["D4", 0.5], ["G4", 0.5], ["D4", 0.5], ["G4", 0.5], ["B4", 0.5], ["D5", 2], ["C5", 1], ["A4", 0.5], ["C5", 1], ["A4", 0.5], ["C5", 0.5], ["A4", 0.5], ["F#4", 0.5], ["A4", 0.5], ["D4", 2]] },
  fuenfte: { bpm: 108, n: [["R", 0.5], ["G4", 0.5], ["G4", 0.5], ["G4", 0.5], ["D#4", 3], ["R", 0.5], ["F4", 0.5], ["F4", 0.5], ["F4", 0.5], ["D4", 3]] },
  entchen: { bpm: 126, n: [["C4", 0.5], ["D4", 0.5], ["E4", 0.5], ["F4", 0.5], ["G4", 1], ["G4", 1], ["A4", 0.5], ["A4", 0.5], ["A4", 0.5], ["A4", 0.5], ["G4", 2], ["A4", 0.5], ["A4", 0.5], ["A4", 0.5], ["A4", 0.5], ["G4", 2], ["F4", 0.5], ["F4", 0.5], ["F4", 0.5], ["F4", 0.5], ["E4", 1], ["E4", 1], ["D4", 0.5], ["D4", 0.5], ["D4", 0.5], ["D4", 0.5], ["C4", 2]] },
  haenschen: { bpm: 126, n: [["G4", 1], ["E4", 1], ["E4", 2], ["F4", 1], ["D4", 1], ["D4", 2], ["C4", 1], ["D4", 1], ["E4", 1], ["F4", 1], ["G4", 1], ["G4", 1], ["G4", 2]] }
};

(() => {
  const q = (mel, o, f, qq = "Welche Melodie spielt die Spieluhr?") => ({ q: qq, mel, o, f });
  const hoeren = {
    id: "hoeren", kind: "mc", title: "Hörrätsel", sub: "Welche Melodie spielt die Spieluhr?",
    colors: ["anga", "safran"], img: "ill_hoeren",
    saying: { sw: "Ngoma ivumayo haidumu.", de: "Die Trommel, die am lautesten dröhnt, hält nicht lange." },
    rules: [
      "Die Spieluhr spielt eine bekannte Melodie: Weihnachtslieder, Klassik, Kinderlieder.",
      "Ihr dürft sie so oft hören, wie ihr wollt – einfach „Nochmal“ drücken.",
      "Gesungen wird erst nach der Auflösung!"
    ],
    questions: [
      q("jingle", ["Jingle Bells", "Kling, Glöckchen, klingelingeling", "We Wish You a Merry Christmas", "Morgen, Kinder, wird’s was geben"], "„Jingle Bells“ wurde 1857 in den USA veröffentlicht. 1965 war es das erste Lied, das im Weltall gespielt wurde: Die Astronauten von Gemini 6 hatten eine Mundharmonika und Glöckchen dabei."),
      q("stille", ["Stille Nacht, heilige Nacht", "O du fröhliche", "Leise rieselt der Schnee", "Ihr Kinderlein, kommet"], "„Stille Nacht“ erklang zum ersten Mal an Heiligabend 1818 in Oberndorf bei Salzburg, begleitet von einer Gitarre. Heute wird es in über 300 Sprachen gesungen."),
      q("wewish", ["We Wish You a Merry Christmas", "Jingle Bells", "Deck the Halls", "Feliz Navidad"], "Das Lied kommt aus England. In einer Strophe verlangen die Sänger Feigenpudding – und wollen erst gehen, wenn sie welchen bekommen!"),
      q("deck", ["Deck the Halls (Fa-la-la-la-la)", "Joy to the World", "Jingle Bells", "Rudolph, das rotnasige Rentier"], "Die Melodie stammt aus Wales und ist mehrere hundert Jahre alt."),
      q("morgen", ["Morgen kommt der Weihnachtsmann", "Alle meine Entchen", "Hänschen klein", "Bruder Jakob"], "Die Melodie ist ein altes französisches Volkslied. Mozart schrieb zwölf Variationen darüber, und auf Englisch kennt man sie als „Twinkle, Twinkle, Little Star“."),
      q("tannenbaum", ["O Tannenbaum", "Alle Jahre wieder", "Süßer die Glocken nie klingen", "Es ist ein Ros entsprungen"], "Die Weihnachtsfassung schrieb der Leipziger Lehrer Ernst Anschütz im Jahr 1824. Die Melodie selbst ist noch älter."),
      q("joy", ["Freue dich, Welt (Joy to the World)", "Tochter Zion", "Stille Nacht, heilige Nacht", "O du fröhliche"], "Der Text stammt vom Engländer Isaac Watts aus dem Jahr 1719. Die Melodie wurde lange Georg Friedrich Händel zugeschrieben."),
      q("freude", ["Ode an die Freude (Beethoven)", "Für Elise (Beethoven)", "Eine kleine Nachtmusik (Mozart)", "Der Frühling (Vivaldi)"], "Die Melodie aus Beethovens 9. Sinfonie ist heute die Hymne der Europäischen Union."),
      q("elise", ["Für Elise", "Mondscheinsonate", "Ode an die Freude", "Schwanensee"], "Beethoven schrieb das Klavierstück um 1810. Wer Elise war, weiß bis heute niemand ganz genau."),
      q("tetris", ["Tetris-Melodie", "Super-Mario-Melodie", "Pac-Man-Melodie", "Pokémon-Titelmelodie"], "Eigentlich ist das ein russisches Volkslied aus dem 19. Jahrhundert: „Korobeiniki“. Weltberühmt wurde es durch das Spiel Tetris."),
      q("birthday", ["Happy Birthday", "Hoch soll er leben", "Viel Glück und viel Segen", "Wie schön, dass du geboren bist"], "Die Melodie schrieben die amerikanischen Schwestern Mildred und Patty Hill im Jahr 1893 – damals noch als Morgenlied für Kinder."),
      q("jakob", ["Bruder Jakob", "Alle meine Entchen", "Kuckuck, Kuckuck, ruft’s aus dem Wald", "Hänschen klein"], "„Bruder Jakob“ ist ein Kanon: Mehrere Gruppen singen dieselbe Melodie versetzt – und es passt trotzdem zusammen."),
      q("brahms", ["Guten Abend, gut’ Nacht", "Weißt du, wie viel Sternlein stehen", "Der Mond ist aufgegangen", "Schlaf, Kindlein, schlaf"], "Johannes Brahms schrieb das Wiegenlied 1868 als Geschenk für eine Freundin, die gerade ein Baby bekommen hatte."),
      q("berg", ["In der Halle des Bergkönigs", "Der Hummelflug", "Säbeltanz", "Walkürenritt"], "Edvard Grieg schrieb die Musik für das Theaterstück „Peer Gynt“. Sie wird immer schneller und lauter – bis zum großen Knall."),
      q("nacht", ["Eine kleine Nachtmusik (Mozart)", "Für Elise (Beethoven)", "Ode an die Freude (Beethoven)", "Der Nussknacker (Tschaikowsky)"], "Mozart komponierte die „Kleine Nachtmusik“ im Jahr 1787 in Wien."),
      q("fuenfte", ["Beethovens 5. Sinfonie", "Also sprach Zarathustra", "Der Hummelflug", "Boléro"], "Ta-ta-ta-taaa! Diese vier Töne gehören zu den berühmtesten der ganzen Musikgeschichte."),
      q("entchen", ["Alle meine Entchen", "Hänschen klein", "Bruder Jakob", "Morgen kommt der Weihnachtsmann"], "Eines der bekanntesten deutschen Kinderlieder – viele lernen es als erstes Lied auf der Blockflöte."),
      q("haenschen", ["Hänschen klein", "Alle meine Entchen", "Fuchs, du hast die Gans gestohlen", "Ein Männlein steht im Walde"], "Der Text ist über 160 Jahre alt. Hänschen zieht in die weite Welt – und kommt am Ende wieder heim zur Mutter.")
    ]
  };
  const at = ROUNDS.findIndex((r) => r.id === "kino");
  ROUNDS.splice(at < 0 ? ROUNDS.length : at + 1, 0, hoeren);
  // Familienrunde: the questions come from the editor (saved in this browser)
  ROUNDS.push({
    id: "familie", kind: "mix", def: false, title: "Familienrunde", sub: "Wie gut kennt ihr euch?",
    colors: ["hibiskus", "safran"], img: "ill_familie",
    saying: { sw: "Damu ni nzito kuliko maji.", de: "Blut ist dicker als Wasser." },
    rules: [
      "Kinderfotos und Fragen über eure eigene Familie – vorbereitet von der Spielleitung.",
      "Bei Fotos wird das Bild immer schärfer: Wer zuerst richtig ruft, bekommt die meisten Meter.",
      "Bei allen anderen Fragen geht es wie gewohnt: zeigen, tippen oder schätzen."
    ],
    get questions() { return window.__FAMQ || []; }
  });
})();

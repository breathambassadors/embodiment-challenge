// As avaliações reais do Google (prints recortados) e o trecho marcado em cada uma.
// O texto da legenda é o do print, letra por letra (apóstrofos e aspas curvos inclusive).
// `marcas`: os retângulos do marca-texto sobre o print, em % [esquerda, topo, largura, altura].

export type Prova = { img: string; nome: string; w: number; h: number; trecho: string; marcas: [number, number, number, number][] }

export const AVALIACOES: Prova[] = [
  {
    img: "/provas/r-gina.webp", nome: "Gina Russell", w: 950, h: 1295,
    trecho: "I walked into my first session skeptical and walked out excited for the next one.",
    marcas: [[15, 76.4, 73, 4.2], [15, 80.5, 61.5, 4.2]],
  },
  {
    img: "/provas/r-marion.webp", nome: "Marion Hester", w: 950, h: 770,
    trecho: "I’ve tried normal therapy in the past but it didn’t work",
    marcas: [[15, 31.2, 81.5, 6.8], [15, 38.1, 10, 6.8]],
  },
  {
    img: "/provas/r-carly.webp", nome: "Carly Broome", w: 950, h: 1568,
    trecho: "As a busy working mom, putting my mental health first is something I haven't done in a long time, and I'm already seeing positive changes.",
    marcas: [[15, 62.6, 76.5, 3.3], [15, 66, 84, 3.3], [15, 69.4, 81.5, 3.3]],
  },
  {
    img: "/provas/r-shelley.webp", nome: "Shelley Schafer", w: 950, h: 555,
    trecho: "not just “another breath work class”",
    marcas: [[15, 80.2, 63, 9.4]],
  },
  {
    img: "/provas/r-megan.webp", nome: "Megan L", w: 950, h: 705,
    trecho: "you still feel like you are receiving completely undivided attention",
    marcas: [[28, 56, 58.3, 7.4], [15, 63.4, 54, 7.4]],
  },
  {
    img: "/provas/r-brooke.webp", nome: "Brooke M", w: 950, h: 915,
    trecho: "Amy welcomes you with a big smile and a genuine hug",
    marcas: [[56.2, 54.4, 34, 5.7], [15, 60.2, 59.5, 5.7]],
  },
  {
    img: "/provas/r-jill.webp", nome: "Jill Helka", w: 950, h: 555,
    trecho: "Any and all skepticism I had is gone.",
    marcas: [[72.2, 70.9, 19, 9.4], [15, 80.2, 42, 9.4]],
  },
  {
    img: "/provas/r-james.webp", nome: "James Brownlie", w: 950, h: 340,
    trecho: "Finally, peace and quiet from all my negative self talk.",
    marcas: [[44.6, 71, 50, 15.4], [15, 86.2, 50.6, 13.8]],
  },
]

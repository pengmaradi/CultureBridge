
const getRandomRGB = () => {
  const hex = Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  return hex;
};

export const imageFor = {

  person: async (id: string | number) => {
    const res = await fetch(`https://akabab.github.io/starwars-api/api/id/${id}.json`);
    const data = await res.json();
    return data.image;
  },

  planet: (id: string) =>
    `https://placeholders.xyz/300x200/${getRandomRGB()}/${getRandomRGB()}?text=Planet-${id}`,
  film: (id: string) =>
    `https://placeholders.xyz/300x200/${getRandomRGB()}/${getRandomRGB()}?text=Film-${id}`,
};

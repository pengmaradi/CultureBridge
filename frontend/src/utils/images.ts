
export const getRandomRGB = (n = 16777215) => {
  return Math.floor(Math.random() * n).toString(16).padStart(6, '0');
};

export const imageFor = {

  person: async (id: string | number) => {
    const res = await fetch(`https://akabab.github.io/starwars-api/api/id/${id}.json`);
    const data = await res.json();
    return data.image;
  },

  planet: (id: string) =>
    `https://placehold.co/300X300/${getRandomRGB()}/${getRandomRGB()}?text=Planet-${id}`,
  film: (id: string) =>
    `https://placehold.co/300X200/${getRandomRGB()}/${getRandomRGB()}?text=Film-${id}`,
};

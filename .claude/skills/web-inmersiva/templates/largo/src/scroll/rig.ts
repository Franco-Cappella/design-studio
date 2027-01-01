import { storyAt } from "./story";

// Estado CONTINUO: el director lo escribe, useFrame lo lee. Nunca pasa por React.
// La capa DOM habla con el 3D solo a través de este objeto (regla de oro 4).
const { cam, light, fx } = storyAt(0);
export const rig = {
  cam, light, fx,
  snap: false,   // reduced motion: la cámara salta siempre
  cuts: 0,       // sumarle uno hace que la cámara salte esa vez, sin viajar
  requestFrame: () => {},
};

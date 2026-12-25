import axios from "axios";
const ENDPOINT = process.env.NEXT_PUBLIC_API_URL + "animals/";
export default async function getAnimalId(ID) {
  
  try {
    const resp = await axios.get(`${ENDPOINT}${ID}`);
    
    return resp.data;
  } catch (error) {
    //console.log("ERROR BITACORA", error);
    return error;
  }
}

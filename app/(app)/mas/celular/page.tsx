import { redirect } from "next/navigation";

/** «Mi celular» ahora vive en «Mis datos» (junto al resto de tus datos personales); la dirección vieja sigue funcionando. */
export default function PaginaCelular() {
  redirect("/mas/datos");
}

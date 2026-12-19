# Plan de Desarrollo: Landing Page de Alta Conversión — ATempo (Venezuela)

> **Propósito de este documento:** Servir como especificación técnica, comercial y de diseño (Blueprint) lista para cargar en **Google AI Studio** (Build / Gemini) y generar la landing page oficial de **ATempo**.
> **Regla de Veracidad Estricta:** Toda la información de productos y marca incluida en este documento proviene **exclusivamente** del archivo `ATempo Catalog.pdf`. Ningún precio, teléfono, dirección o dato comercial ha sido inventado; los campos faltantes se encuentran señalados con `[COMPLETAR]` para ser llenados con los datos oficiales de la tienda antes del despliegue.

---

## 1. Información de la Marca y Estado de Fuentes

### 1.1 Datos Verificados del Catálogo (`ATempo Catalog.pdf`)
* **Nombre de la tienda:** ATempo
* **País de operación:** Venezuela
* **Titular oficial de portada (Pág. 1):** `DESCUBRE LA ELEGANCIA`
* **Subtítulo oficial de portada (Pág. 1):** `Colección de relojes para el hombre moderno`
* **Marcas comercializadas en el catálogo:**
  * **POEDAGAR** (23 fichas de catálogo — Movimiento de Cuarzo)
  * **WINNER** (1 ficha de catálogo — Movimiento Automático)
* **Logotipo oficial (Pág. 1):** Emblema circular con fondo azul marino oscuro y símbolo dorado de reloj/escudo con números romanos (`I`–`XII`) y subesfera a las 6.
* **Red social oficial:** Instagram [`@atempo.ven`](https://www.instagram.com/atempo.ven)

### 1.2 Datos Pendientes del Perfil de Instagram (`@atempo.ven`)
> ⚠️ **Nota de transparencia técnica:** Debido a las restricciones de acceso e indexación de Instagram, no fue posible leer automáticamente la biografía ni las historias destacadas de `@atempo.ven`. Para **no inventar datos ficticios**, el equipo de ATempo deberá reemplazar las siguientes variables antes de publicar en producción:

```env
# CONFIGURACIÓN COMERCIAL DE ATEMPO (Extraer manualmente de @atempo.ven)
STORE_NAME="ATempo"
INSTAGRAM_URL="https://www.instagram.com/atempo.ven"
INSTAGRAM_HANDLE="@atempo.ven"
WHATSAPP_NUMBER="584121327828"
STORE_CITY="Lechería-Venezuela"
STORE_BIO_SLOGAN="RELOJES 100% ORIGINALES"
SHIPPING_POLICY="Envíos 24-48 horas a toda Venezuela"

---

## 2. Estrategia de Ventas y Conversión (Enfoque Venezuela)

Para maximizar las ventas de relojería en el mercado venezolano, la landing page no debe ser un catálogo estático, sino un **embudo de conversión directo a cierre asistido (WhatsApp / Instagram DM)**:

1. **Diseño Mobile-First (Prioridad 100% Móvil):** La gran mayoría del tráfico proveniente de Instagram (`@atempo.ven`) abrirá la página desde el navegador integrado de Instagram en su teléfono. Los botones deben ser grandes, el catálogo ágil y las imágenes ligeras (`.webp`).
2. **Botón de Compra Inteligente (WhatsApp Prellenado):** Cada tarjeta de reloj y cada modal de producto incluirá un botón **"Consultar disponibilidad / Pedir por WhatsApp"** que abre el chat con un mensaje dinámico según el modelo y el color elegido por el cliente:
   * *Ejemplo automático:* `"Hola ATempo, vengo de la página web y me interesa el reloj POEDAGAR 924 en color Oro Rosa / Esfera Azul. ¿Cuál es su precio y disponibilidad?"`
   * *Alternativa secundaria:* Botón **"Escribir por Instagram DM"** directo a `@atempo.ven`.
3. **Sistema de Precios Flexible:** Dado que el catálogo PDF no incluye los precios de venta en Venezuela, el código debe permitir activar/desactivar la visualización de precios desde un archivo de configuración (`showPrices: false` por defecto, mostrando `"Consultar precio"` hasta que la tienda cargue el listado oficial en USD).
4. **Filtros de Decisión Rápida:** Permitir al comprador filtrar el catálogo de 24 modelos en 1 clic por:
   * **Marca:** Todos | POEDAGAR | WINNER
   * **Movimiento:** Cuarzo | Automático
   * **Correa / Material:** Acero Inoxidable | Cuero | Silicona | Textil/Lona
   * **Buscador por código:** (Ej. escribir `"924"`, `"910"`, `"02B"`).
5. **Sección Diferenciadora "Producto Estrella Automático":** El modelo **WINNER 02B** (Págs. 46–47) es el **único reloj con movimiento automático** de todo el catálogo. Dedicarle un bloque destacado eleva la percepción de valor de la marca y captura a compradores que buscan relojería mecánica.
6. **Prueba Visual de Calidad (Objeciones Resueltas):** Usar las fotografías reales del PDF que muestran la **luminiscencia nocturna (Strong Luminous)**, el **cristal Hardlex** y la **resistencia 3 ATM** para responder dudas técnicas antes de que el cliente escriba.

---

## 3. Dirección de Arte y Sistema de Diseño (UI/UX)

La identidad visual se deriva directamente del logotipo y la portada de `ATempo Catalog.pdf`:

* **Paleta de Colores:**
  * **Fondo Principal (Dark Luxury):** `#0B111E` (Azul noche profundo, armonizado con el fondo del logo)
  * **Superficies / Tarjetas:** `#131C2E` con bordes sutiles `#243149`
  * **Acento Primario (Dorado ATempo):** `#D9A45B` (Hover: `#E8BC7B`) — extraído del escudo dorado del logo
  * **Texto Principal:** `#F8FAFC` (Blanco mármol)
  * **Texto Secundario:** `#94A3B8` (Gris acero)
  * **Modo Claro (Opcional para tarjetas de producto):** Fondo `#F8FAFC` / mármol claro en las imágenes de los relojes para mantener contraste limpio con los renders del PDF.
* **Tipografía (Google Fonts):**
  * **Títulos / Encabezados:** `Cinzel` o `Playfair Display` (transmite alta relojería y elegancia masculina).
  * **Cuerpo / Especificaciones / Botones:** `Plus Jakarta Sans` o `Inter` (máxima legibilidad en móviles).
* **Micro-interacciones:**
  * Efecto *hover* suave en tarjetas de relojes con elevación y borde dorado sutil.
  * Selector visual de variantes de color dentro del modal de producto que cambia la foto al instante.
  * Botón flotante discreto de WhatsApp en la esquina inferior derecha.

---

## 4. Arquitectura de Secciones de la Landing Page

### Sección 1: Navbar (Barra de Navegación Fija)
* Izquierda: Logotipo circular de **ATempo** (extraído de Pág. 1) + texto `ATEMPO`.
* Centro: Enlaces suaves a `Colección`, `Edición Automática`, `Calidad`, `Cómo Comprar`.
* Derecha: Ícono de Instagram (`@atempo.ven`) + botón dorado `Contactar`.

### Sección 2: Hero Section (Impacto Inicial)
* **Imagen:** Composición de los 6 relojes sobre mármol de la **Pág. 1**.
* **Etiqueta superior:** `ATEMPO • VENEZUELA`
* **Título H1:** `DESCUBRE LA ELEGANCIA`
* **Subtítulo:** `Colección de relojes para el hombre moderno`
* **CTAs:**
  * Primario (dorado): `Explorar Catálogo` (scroll suave al catálogo)
  * Secundario (borde sutil): `Ver en Instagram @atempo.ven`

### Sección 3: Cinta de Especificaciones Clave (Datos Verídicos del PDF)
4 tarjetas minimalistas con íconos vectoriales (`lucide-react`):
1. **Acero Inoxidable:** Cajas construidas en acero inoxidable de alta durabilidad.
2. **Resistencia 3 ATM:** Protección comprobada contra salpicaduras y lluvia ligera.
3. **Visión Nocturna:** Manecillas e índices con recubrimiento luminoso (*Strong Luminous*).
4. **Precisión Superior:** Relojería de cuarzo de alta precisión y edición automática.

### Sección 4: Catálogo Interactivo de Productos (Núcleo de Ventas)
* Barra de búsqueda por código de modelo + botones de filtro (Marca, Movimiento, Tipo de Correa).
* **Grid responsivo:** 1 columna en móvil pequeño, 2 en móvil/tablet, 3 o 4 en escritorio.
* **Cada Tarjeta de Reloj muestra:**
  * Imagen principal del modelo.
  * Badge superior: Marca (`POEDAGAR` / `WINNER`) y tipo de movimiento (`Cuarzo` / `Automático`).
  * Nombre del modelo (Ej. `POEDAGAR 924`).
  * Resumen rápido: Material + `3 ATM` + `Luminoso`.
  * Indicador de cantidad de variantes disponibles (Ej. `6 colores disponibles`).
  * Botón `Ver Detalles y Colores`.
* **Modal / Vista Detallada del Producto:**
  * Galería interactiva (Foto principal, fotos en muñeca/lifestyle, foto nocturna/waterproof y selector de cada variante de color del PDF).
  * Ficha técnica exacta del PDF (Movimiento, Material, Resistencia al Agua, Detalles).
  * Botón CTA principal: **`Consultar este modelo por WhatsApp`** (envía modelo + variante exacta).

### Sección 5: Destacado "Edición Automática" (WINNER 02B)
* Bloque a ancho completo con diseño premium oscuro destacando el **WINNER 02B** (Págs. 46–47), resaltando su **movimiento automático**, caja de acero inoxidable, resistencia 3 ATM y display luminoso.

### Sección 6: Ingeniería y Detalles (Showcase Técnico)
* Comparativa visual usando los gráficos técnicos reales del PDF:
  * **Efecto Luminoso Nocturno:** Fotos de oscuridad (Págs. 2, 8, 20).
  * **Protección 3 ATM y Cristal Hardlex:** Gráficos de resistencia a lluvia/lavado de manos y cristal (Págs. 4, 10, 16, 23).

### Sección 7: Proceso de Compra en Venezuela (Bloque Configurable)
* 3 pasos simples: `1. Elige tu modelo y color` → `2. Confirma disponibilidad por WhatsApp o Instagram` → `3. Recibe tu reloj en Venezuela`.
* Tarjetas informativas enlazadas a las variables de configuración (`SHIPPING_POLICY`, `PAYMENT_METHODS`, `STORE_CITY`) — **no renderizar texto inventado si la variable está vacía**.

### Sección 8: Footer (Pie de Página)
* Logo ATempo, enlace oficial a Instagram (`https://www.instagram.com/atempo.ven`), botón directo a WhatsApp (`[COMPLETAR]`), menú rápido y derechos reservados `© ATempo Venezuela`.

---

## 5. Base de Datos Verídica de Productos y Mapeo de Imágenes del PDF

> **Instrucción para Google AI Studio:** Almacenar este catálogo en `src/data/products.ts`. Cada entrada refleja estrictamente los datos de `ATempo Catalog.pdf`.
> *Nota técnica sobre páginas 25 a 47:* Para los modelos de las páginas 2 a 24 se listan las variantes visuales exactas confirmadas en las imágenes del PDF. Para los modelos de las páginas 25 a 47 se conserva el mapeo exacto de páginas de `"Colores disponibles"` del PDF para cargar sus respectivas fotos recortadas sin inventar colores.

### 5.1 Inventario Completo (24 Fichas de Catálogo)

| # | Marca | Modelo | Movimiento | Material (PDF) | Resistencia | Detalles Verídicos (PDF) | Variantes / Colores Verificados | Páginas PDF (Imágenes) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **POEDAGAR** | **924** | Cuarzo de alta precisión | Caja y brazalete integrado de Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha, manecillas luminosas (*Strong Luminous*), bisel octogonal con tornillos, esfera texturizada | 6 variantes: (1) Negro/Negro, (2) Acero/Negro, (3) Acero/Azul, (4) Acero/Blanco, (5) Oro Rosa/Negro, (6) Oro Rosa/Azul | Pág. 2 (principal, 2 lifestyle, luminoso), Pág. 3 (6 variantes) |
| 2 | **POEDAGAR** | **913** | Cuarzo de alta precisión | Caja de Acero Inoxidable y correa de silicona* | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha, manecillas luminosas, cristal Hardlex, subesferas deportivas | 4 variantes: (1) Negro/Oro Rosa-Negro, (2) Oro Rosa-Negro/Negro, (3) Oro Rosa-Negro/Azul, (4) Acero-Negro/Negro | Pág. 4 (lifestyle, waterproof, collage 4 specs), Pág. 5 (4 variantes) |
| 3 | **POEDAGAR** | **859** | Cuarzo de alta precisión | Caja de Acero Inoxidable y correa de cuero* | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha, manecillas y números luminosos, cristal Hardlex, protector de corona lateral, cronógrafo | 5 combinaciones (6 fotos en pág. 7): (1) Dorado/Blanco, (2) Acero/Azul, (3) Acero/Negro, (4) Acero/Verde, (5) Dorado/Negro (todas correa cuero marrón) | Pág. 6 (2 lifestyle, collage 4 specs), Pág. 7 (variantes) |
| 4 | **POEDAGAR** | **983** | Cuarzo de alta precisión | Caja de Acero Inoxidable y correa de cuero* | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha, manecillas e índices luminosos, cristal Hardlex, caja cuadrada/octogonal industrial | 6 variantes (correa cuero negro): (1) Oro Rosa/Negro, (2) Oro Rosa/Azul, (3) Negro/Negro-Oro Rosa, (4) Negro/Negro-Plata, (5) Negro/Azul-Plata, (6) Acero/Negro-Plata | Pág. 8 (lifestyle, luminoso, collage 4 specs), Pág. 9 (6 variantes) |
| 5 | **POEDAGAR** | **910** | Cuarzo de alta precisión | Caja y brazalete de Acero Inoxidable (estilo Jubilee) | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha con lupa, manecillas y puntos luminosos, cristal Hardlex, bisel estriado, números romanos | 6 variantes: (1) Negro-Acero/Negro, (2) Bicolor/Negro, (3) Bicolor/Azul petróleo, (4) Acero/Negro, (5) Acero/Blanco, (6) Bicolor/Blanco | Pág. 10 (principal, lifestyle, waterproof, collage), Pág. 11 (6 variantes) |
| 6 | **POEDAGAR** | **870** | Cuarzo de alta precisión | Caja y brazalete de Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Manecillas e índices luminosos, cristal Hardlex, caja cuadrada con tornillos y esfera con líneas horizontales *(ver nota auditoría sobre fecha)* | 6 variantes: (1) Bicolor/Azul (pág. 12), (2) Bicolor/Blanco, (3) Acero/Negro, (4) Acero/Azul, (5) Negro/Negro-Dorado, (6) Bicolor/Negro | Pág. 12 (2 lifestyle, collage 4 specs), Pág. 13 (5 variantes) |
| 7 | **POEDAGAR** | **860** | Cuarzo de alta precisión | Caja de Acero Inoxidable y correa de cuero | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha, manecillas luminosas, cronógrafo 3 subesferas, textura tipo fibra de carbono | 4 variantes: (1) Negro/Negro-Oro Rosa (cuero negro), (2) Acero/Azul-Oro Rosa (cuero azul), (3) Negro/Negro-Plata (cuero negro), (4) Negro/Marrón-Oro Rosa (cuero marrón) | Pág. 14 (2 lifestyle, waterproof), Pág. 15 (4 variantes) |
| 8 | **POEDAGAR** | **970** | Cuarzo de alta precisión | Caja y brazalete integrado de Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha, manecillas luminosas, cristal Hardlex, cronógrafo 3 subesferas en contraste plateado | 4 variantes: (1) Negro/Negro-Dorado, (2) Acero/Negro, (3) Acero/Azul, (4) Dorado/Azul | Pág. 16 (principal, estuche, waterproof, collage), Pág. 17 (4 variantes) |
| 9 | **POEDAGAR** | **808** | Cuarzo de alta precisión | Caja de Acero Inoxidable y correa textil/lona | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha, manecillas luminosas, taquímetro, cronógrafo con indicador 24h sol/luna | 6 variantes: (1) Acero/Negro (correa negra), (2) Negro/Azul (correa azul), (3) Acero/Azul (correa azul), (4) Acero/Blanco-Dorado (correa negra), (5) Acero/Verde (correa verde), (6) Negro/Negro (correa negra) | Pág. 18 (principal, estuche, waterproof), Pág. 19 (6 variantes) |
| 10 | **POEDAGAR** | **959** | Cuarzo de alta precisión | Caja y brazalete de Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y día de la semana (`SAT 8`), manecillas e índices luminosos, cristal Hardlex, bisel deportivo numerado | 6 variantes: (1) Bicolor/Dorado, (2) Negro/Negro-Amarillo, (3) Bicolor/Verde, (4) Bicolor/Azul, (5) Acero/Verde, (6) Dorado/Dorado | Pág. 20 (principal, lifestyle, collage, luminoso), Pág. 21 (6 variantes) |
| 11 | **POEDAGAR** | **958** | Cuarzo de alta precisión | Caja y brazalete facetado de Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y día de la semana (`SUN 8`), manecillas luminosas, caja tipo tonel con números romanos | 3 variantes: (1) Dorado/Dorado, (2) Bicolor/Negro, (3) Bicolor/Verde | Pág. 22 (3 fotos en estuche) |
| 12 | **POEDAGAR** | **930** | Cuarzo de alta precisión | Caja de Acero Inoxidable (brazalete integrado acero / opción cuero) | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y día de la semana (`SAT 8`), manecillas luminosas, cristal Hardlex, esfera minimalista rayos de sol | 4 variantes: (1) Acero-Bisel Oro Rosa/Blanco, (2) Acero/Azul, (3) Acero/Verde Turquesa, (4) Acero/Azul con correa de cuero azul texturizado | Pág. 23 (principal, lifestyle, waterproof, collage), Pág. 24 (4 variantes) |
| 13 | **POEDAGAR** | **680** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM / 30M (Salpicaduras y lluvia ligera) | Función de fecha y manecillas luminosas (*Strong Night Light*) | Extraer colores exactos de Pág. 26 | Pág. 25 (principal), Pág. 26 (colores disponibles) |
| 14 | **POEDAGAR** | **962** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y día de la semana (`SAT 8`), manecillas luminosas (*Strong Luminous*) | Extraer colores exactos de Pág. 28 | Pág. 27 (principal + luminoso), Pág. 28 (colores disponibles) |
| 15 | **POEDAGAR** | **926** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y manecillas luminosas, subesferas multifunción | Extraer colores exactos de Pág. 30 | Pág. 29 (principal), Pág. 30 (colores disponibles) |
| 16 | **POEDAGAR** | **921** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha, manecillas luminosas, taquímetro y subesferas cronógrafo | Extraer colores exactos de Pág. 32 | Pág. 31 (principal), Pág. 32 (colores disponibles) |
| 17 | **POEDAGAR** | **989** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y manecillas luminosas (inscripción esfera: *GENIUS 1853*) | Extraer colores exactos de Pág. 34 | Pág. 33 (principal), Pág. 34 (colores disponibles) |
| 18 | **POEDAGAR** | **628** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y manecillas luminosas, sellado anti-niebla | Extraer colores exactos de Pág. 36 | Pág. 35 (principal), Pág. 36 (colores disponibles) |
| 19 | **POEDAGAR** | **8058** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y manecillas luminosas | Extraer colores exactos de Pág. 38 | Pág. 37 (principal), Pág. 38 (colores disponibles) |
| 20 | **POEDAGAR** | **613** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y manecillas luminosas, sellado anti-niebla | Extraer colores exactos de Pág. 40 | Pág. 39 (principal), Pág. 40 (colores disponibles) |
| 21 | **POEDAGAR** | **922 (Ed. 1)** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Función de fecha y manecillas luminosas (*Strong Luminous*) | Extraer colores exactos de Pág. 42 | Pág. 41 (principal), Pág. 42 (colores disponibles) |
| 22 | **POEDAGAR** | **922 (Ed. 2)*** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM (Salpicaduras y lluvia ligera) | Esfera multifunción (*Start/Pause/Reset*, calendario, indicador Día y Noche / estrellas), manecillas luminosas | Extraer colores exactos de Pág. 44 | Pág. 43 (principal + diagrama), Pág. 44 (colores disponibles) |
| 23 | **POEDAGAR** | **922 (Ed. 3)*** | Cuarzo de alta precisión | Caja Acero Inoxidable | 3 ATM / 30M (Salpicaduras y lluvia ligera) | Función de fecha y manecillas luminosas, anillo sellado anti-niebla | 1 presentación principal en Pág. 45 | Pág. 45 (principal) |
| 24 | **WINNER** | **02B** | **Automático** | Caja Acero Inoxidable (tapa trasera acero alta calidad) | 3 ATM (Salpicaduras y lluvia ligera) | **Movimiento mecánico automático**, función de fecha y manecillas luminosas (*Luminous Display*) | Extraer colores exactos de Pág. 47 | Pág. 46 (principal), Pág. 47 (colores disponibles) |

---

## 6. Auditoría de Calidad del Catálogo PDF (Correcciones Obligatorias Antes de Publicar)

Como experto en desarrollo web y ventas, se detectaron **5 detalles críticos** en el PDF original que conviene corregir en la web para proyectar máxima profesionalidad y evitar reclamos:

1. **Ortografía en descripciones del PDF:**
   * En Pág. 4 (Poedagar 913) dice `"mango de cilicona"` → Corregir en la web a **`"Correa de silicona"`**.
   * En Págs. 6 y 8 (Poedagar 859 y 983) dice `"manga de cuero"` → Corregir en la web a **`"Correa de cuero"`**.
2. **Código de modelo repetido (`POEDAGAR 922`):**
   * El número `922` aparece asignado a **tres relojes distintos** en las páginas **41–42**, **43–44** y **45**. Se recomienda que el dueño de ATempo verifique las referencias reales de las páginas 43 y 45 antes de lanzar la web para evitar errores en pedidos por WhatsApp.
3. **Etiquetas de precio de fábrica en fotografías chinas:**
   * En las fotos de estuche de las páginas **16 y 18** aparece una etiqueta impresa de fábrica que dice `$:398.8`, en la **22** dice `¥:3988`, en la **35** dice `$:299.9` y en la **37** dice `3888元`.
   * **Recomendación comercial:** No usar esas fotos con etiqueta como imagen principal de tarjeta (o recortar/difuminar la etiqueta) para evitar que el cliente venezolano crea que el reloj cuesta casi $400 USD y abandone la página.
4. **Inconsistencia menor en POEDAGAR 870 (Págs. 12–13):**
   * La ficha de texto indica `"Función de fecha y manecillas luminosas"`, pero las imágenes muestran una esfera cuadrada limpia sin ventana de fecha. Verificar físicamente el reloj y ajustar el texto si no posee fechador.
5. **Resistencia al agua en gráfico de Pág. 45:**
   * El gráfico del fabricante en Pág. 45 dice `"30ATM"` (error tipográfico del proveedor chino, ya que en la esfera dice `30M WATER RESISTANT` = `3 ATM`). En la web mantener estrictamente **`3 ATM (Salpicaduras y lluvia ligera)`** para evitar garantías por inmersión indebida.

---

## 7. Guía de Extracción y Estructura de Imágenes

Para alimentar el proyecto en Google AI Studio / entorno local con las imágenes reales de `ATempo Catalog.pdf`, se debe extraer cada imagen limpia del PDF y guardarla siguiendo esta convención:

### Comando recomendado para extracción automática (si se usa CLI en PC)
```bash
# Extrae todas las imágenes incrustadas en calidad original desde el PDF
pdfimages -png "ATempo Catalog.pdf" ./raw_images/img
```
*(Alternativamente, usar una herramienta visual como Adobe Acrobat, Canva o ILovePDF "Extraer imágenes de PDF" y renombrar los archivos según la tabla inferior).*

### Estructura de carpetas del proyecto
```text
public/
└── images/
    ├── brand/
    │   ├── atempo-logo.png          # Logo circular (Pág. 1)
    │   └── hero-collection.webp     # Banner 6 relojes sobre mármol (Pág. 1)
    └── products/
        ├── poedagar-924/
        │   ├── main.webp            # Pág. 2 (Oro Rosa / Azul)
        │   ├── lifestyle-1.webp     # Pág. 2 (En muñeca traje)
        │   ├── luminous.webp        # Pág. 2 (Modo nocturno)
        │   ├── var-black.webp       # Pág. 3 (#1)
        │   ├── var-steel-black.webp # Pág. 3 (#2)
        │   ├── var-steel-blue.webp  # Pág. 3 (#3)
        │   ├── var-steel-white.webp # Pág. 3 (#4)
        │   ├── var-rose-black.webp  # Pág. 3 (#5)
        │   └── var-rose-blue.webp   # Pág. 3 (#6)
        ├── poedagar-913/            # Págs. 4-5
        ├── poedagar-859/            # Págs. 6-7
        ├── poedagar-983/            # Págs. 8-9
        ├── poedagar-910/            # Págs. 10-11
        ├── poedagar-870/            # Págs. 12-13
        ├── poedagar-860/            # Págs. 14-15
        ├── poedagar-970/            # Págs. 16-17
        ├── poedagar-808/            # Págs. 18-19
        ├── poedagar-959/            # Págs. 20-21
        ├── poedagar-958/            # Pág. 22
        ├── poedagar-930/            # Págs. 23-24
        ├── poedagar-680/            # Págs. 25-26
        ├── poedagar-962/            # Págs. 27-28
        ├── poedagar-926/            # Págs. 29-30
        ├── poedagar-921/            # Págs. 31-32
        ├── poedagar-989/            # Págs. 33-34
        ├── poedagar-628/            # Págs. 35-36
        ├── poedagar-8058/           # Págs. 37-38
        ├── poedagar-613/            # Págs. 39-40
        ├── poedagar-922-ed1/        # Págs. 41-42
        ├── poedagar-922-ed2/        # Págs. 43-44
        ├── poedagar-922-ed3/        # Pág. 45
        └── winner-02b/              # Págs. 46-47
```

---

## 8. Arquitectura Técnica y Fases de Desarrollo

### Stack Tecnológico Recomendado (Compatible con Google AI Studio Build)
* **Framework:** React 18+ con TypeScript y Vite.
* **Estilos:** Tailwind CSS (configuración personalizada con colores `#0B111E` y `#D9A45B`).
* **Íconos:** `lucide-react`.
* **Estructura de código:**
  * `src/config/store.ts` — Variables editables de la tienda (Instagram, WhatsApp, envíos, pagos, bandera `showPrices`).
  * `src/data/products.ts` — Arreglo tipado (`WatchProduct[]`) con los 24 modelos y sus rutas de imagen.
  * `src/components/Navbar.tsx`
  * `src/components/Hero.tsx`
  * `src/components/ValueProps.tsx`
  * `src/components/CatalogSection.tsx` (Buscador + Filtros + Grid)
  * `src/components/ProductModal.tsx` (Galería + Selector de colores + Link dinámico WhatsApp)
  * `src/components/AutomaticSpotlight.tsx` (Destacado WINNER 02B)
  * `src/components/QualityShowcase.tsx` (Luminiscencia + 3 ATM + Hardlex)
  * `src/components/HowToBuy.tsx`
  * `src/components/Footer.tsx`

### Cronograma de Implementación
* **Fase 1 (Preparación de activos):** Extraer imágenes del PDF en formato `.webp`, recortar etiquetas de fábrica chinas y completar el archivo `src/config/store.ts` con la bio, WhatsApp y métodos de pago reales de `@atempo.ven`.
* **Fase 2 (Generación en Google AI Studio):** Cargar este archivo `.md` + el prompt maestro de la Sección 9 en Google AI Studio Build para generar la aplicación completa en React + Tailwind.
* **Fase 3 (Integración de medios y auditoría):** Subir la carpeta `public/images/`, verificar las referencias duplicadas del modelo `922` y validar el enlace de WhatsApp en dispositivos móviles reales (Android/iOS).
* **Fase 4 (Despliegue y enlace a Instagram):** Publicar en Vercel, Netlify o Cloudflare Pages (gratuito/bajo costo con HTTPS), configurar metaetiquetas Open Graph (para vista previa elegante al compartir por WhatsApp) y colocar el enlace en la biografía de `@atempo.ven`.

---

## 9. Prompt Maestro Listo para Google AI Studio

Copia y pega el siguiente prompt en **Google AI Studio** adjuntando este mismo archivo `.md` y las imágenes exportadas del catálogo:

```text
Actúa como un desarrollador Senior Frontend (React + TypeScript + Tailwind CSS) y especialista en diseño UI/UX de relojería de lujo y conversión e-commerce.

Utiliza estrictamente la especificación contenida en el documento adjunto `plan_desarrollo_atempo.md` para construir la landing page oficial de la tienda **ATempo (Venezuela)**.

REGLAS OBLIGATORIAS:
1. NO inventes precios, testimonios falsos, direcciones ni números de teléfono. Usa un archivo centralizado `src/config/store.ts` con placeholders claros (`[COMPLETAR]`) para WhatsApp, ciudad, envíos y métodos de pago, y enlaza el Instagram oficial real: https://www.instagram.com/atempo.ven.
2. Utiliza la identidad visual exacta de ATempo: fondo oscuro elegante (#0B111E), tarjetas (#131C2E), acentos dorados (#D9A45B), tipografía `Cinzel` para títulos y `Plus Jakarta Sans` para textos.
3. Incluye el titular oficial del catálogo ("DESCUBRE LA ELEGANCIA") y el subtítulo ("Colección de relojes para el hombre moderno").
4. Carga los 24 productos verídicos del catálogo (23 modelos POEDAGAR + 1 modelo WINNER 02B) en `src/data/products.ts` con sus especificaciones reales, variantes de color y rutas a `public/images/products/...` (implementando un fallback visual elegante mientras el usuario carga cada imagen real del PDF).
5. Implementa un catálogo interactivo con:
   - Buscador por código de modelo.
   - Filtros por Marca (POEDAGAR / WINNER), Movimiento (Cuarzo / Automático) y Tipo de Correa (Acero Inoxidable / Cuero / Silicona / Textil).
   - Modal de detalle de producto con galería, selector de variantes de color y botón de WhatsApp que genera un mensaje prellenado con el modelo y color elegido, más un botón secundario hacia Instagram @atempo.ven.
6. Crea una sección destacada exclusiva para el reloj automático **WINNER 02B** y una sección de calidad técnica (3 ATM, Luminiscencia Nocturna y Acero Inoxidable).
7. Asegúrate de que el diseño sea 100% responsive (mobile-first), rápido y limpio.
```
> Idiomas: [🇺🇸 Inglés](https://github.com/LuisMiSanVe/StatsDashboard/blob/main/README.md) | [🇪🇸 Español](https://github.com/LuisMiSanVe/StatsDashboard/blob/main/README.es.md) | [🇯🇵 Japonés](https://github.com/LuisMiSanVe/StatsDashboard/blob/main/README.jp.md)
# 📈 Panel de control de Estadísticas
[![VisualStudioCode](https://img.shields.io/badge/Visual_Studio_Code-0078D4?style=for-the-badge&logo=visual%20studio%20code&logoColor=white)](https://code.visualstudio.com/)
[![NuGet](https://img.shields.io/badge/NuGet-%23004880.svg?style=for-the-badge&logo=nuget&logoColor=white)](https://www.nuget.org/)
[![itchIO](https://img.shields.io/badge/Itch-%23FF0B34.svg?style=for-the-badge&logo=Itch.io&logoColor=white)](https://kommagames.itch.io/)
[![Marketplace](https://img.shields.io/badge/VS_Marketplace-5C2D91?style=for-the-badge&logo=visual%20studio&logoColor=white)](https://marketplace.visualstudio.com/publishers/luismisanvekomma)
[![HuggingFace](https://img.shields.io/badge/Hugging%20Face-%23000040.svg?style=for-the-badge&logo=Hugging%20Face&logoColor=ffdf00)](https://huggingface.co/Komma-LuisMiSanVe)
[![JavaScript](https://img.shields.io/badge/javascript-%23ff8040.svg?style=for-the-badge&logo=JavaScript&logoColor=ffffff)](https://developer.mozilla.org/docs/Web/JavaScript)

Panel de control Web de `Node.js` que rastrea las descargas del software que has compartido por diferentes plataformas, todo en la misma interfaz web.

> [!NOTE]
> Gracias a [Satori Ci](https://satori.ci/) por su análisis de seguridad y por proporcionar los [arreglos](https://github.com/LuisMiSanVe/StatsDashboard/issues/6) correspondientes.

## 📝 Explicación de Tecnología
Un servidor `Node.js` publica tu página web y esta sincroniza tu cantidad de descargas preguntando a las diferentes plataformas con peticiones de `API` o `HTTP`, por lo que para algunas plataformas necesitas una **clave de API** para autorizar las peticiones.

Las plataformas compatibles actualmente son las siguientes:
- **Github** (Descargas en Lanzamientos/Paquetes y clones del repo en los últimos 14 días)
- **itch.io** (Descargas totales de todos los juegos juntos)
- **NuGet Gallery**
- **Visual Studio Extension Marketplace**
- **Hugging Face**

## 📋 Prerequisitos
Para armar el servidor que publica tu página web, necesitas tener [Node.js](https://nodejs.org/) instalado.

## 🛠️ Instalación
Una vez con `Node.js` instalado, inicia `server.js` con el siguiente comando:
```
node server.js
```
Tambien puedes usar los scripts `.bat` y de `Powershell` en los [Lanzamientos](https://github.com/LuisMiSanVe/StatsDashboard/releases) para iniciar el servidor.

> [!NOTE]
> El script the Powershell permite tener el servidor abierto en segundo plano sin tener una terminal abierta.

Entra a [localhost:8080](http://localhost:8080/) en tu navegador web preferido para visitar la página.

> [!IMPORTANT]
> El servidor publica la página en el puerto `8080` por defecto, si tienes algun otro servicio usando ese puerto, cambialo desde el script.

## 🎨 Opciones de Personalización
Dentro de la página, puedes ir a `⚙️ Configuración` para activar/desactivar y conectar las plataformas que uses.

> [!NOTE]
> Las plataformas desactivadas no se sincronizarán aunque estén conectadas.

> [!WARNING]
> Ten en cuenta que para conseguir el número de descargas de Github se realizan muchas solicitudes, las cuales pueden relentizar el proceso de sincronización o incluso Github puede bloquear la petición si tu cantidad de repositios es demasiado grande.
> Esto también se aplica en medida a las otras plataformas pero es mucho mas notorio con Github.

También puedes cambiar el estilo visual de los elementos del Dashboard en sus respectivos `.css`.

## 📂 Archivos
La aplicación web crea dos archivos del usuario para guardar datos:
- **config.json**
- **history.json**

Tal y como dice su nombre, guardan la configuración y el historial de descargas respectivamente.

> [!CAUTION]
> Se extremadamente cuidadoso con `config.json` ya que contiene las API Keys guardadas en texto plano, ¡por favor no los filtre!

## 💻 Tecnologías usadas
- Lenguaje de programación: [JavaScript](https://developer.mozilla.org/docs/Web/JavaScript)
- Framework: [Node.js](https://nodejs.org/)
- IDE Recomendado: [VS Code](https://code.visualstudio.com/)

<details>
  <summary>⚠ Contenido generado por IA</summary>
  Este repositorio contiene código generado por IA, el cual es completamente <b>revisado y verificado</b> con la finalidad de aprender diferentes tecnologías y las formas de usarlas.

  Los archivos README (LEEME) están escritos a mano despues de comprender y revisar el código generado por IA.

  Esta nota solo aplica a aquellos repositorios con una gran cantidad de contenido generado por IA.
</details>
const searchInput = document.querySelector('#searchInput');
const errorMenssage = document.getElementById('errorMessage');
const loading = document.getElementById('loading');
const createRepoForm = document.getElementById('createRepoForm');
const demoOutput = document.getElementById('demoOutput');
const token = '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';
let repoActual = '';
let idIntervalo = -1;

searchInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        buscarRepositorios();
    }
});

// function datosAutentication() {
//     const headers = new Headers();
//     headers.append('Authorization', `bearer ${token}`);

//     return headers;
// }

function datosAutentication() {
    return {
        Authorization: `Bearer ${token}`,
    }
}

// async function buscarRepositorios() {
//     const headers = datosAutentication();
//     const method = 'GET';
//     const endPoint = `https://api.github.com/users/${searchInput.value}/repos`;
//     const queryParams = 'sort=updated&direction=desc&per_page=5';

//     if (searchInput.value === '') {
//         mostrarError(`Debe indicar un usuario`);
//         return;
//     }

//     try {
//         ocultarError();
//         mostrarCargando();

//         const response = await fetch(`${endPoint}?${queryParams}`,
//             {
//                 headers,
//                 method,
//             });

//         ocultarCargando();

//         if (!response.ok) {
//             if (response.status === 404)
//                 mostrarError('Usuario inexistente!');
//             else if (response.status === 401)
//                 mostrarError('Error al autenticar!');
//             else
//                 mostrarError('No se posible consultar los repositorios de ese usuario');
//             return;
//         }
//         const data = await response.json();
//         mostrarRepositorios(data);
//         mostrarElemento('acciones');
//     } catch (error) {
//         mostrarError(`Se generó un error: ${error.message}`);
//     }
// }

function crearInstanciaAxios() {
    return axios.create({
        baseURL: 'https://api.github.com',
        timeout: 10 * 1000,
        headers: datosAutentication(),
    });
}

async function buscarRepositorios() {
    const endPoint = `/users/${searchInput.value}/repos`;
    const axiosInstance = crearInstanciaAxios();

    try {
        ocultarError();
        mostrarCargando();
        const response = await axiosInstance.get(endPoint, {
            params: {
                sort: 'updated',
                direction: 'desc',
                per_page: 5
            }
        });

        ocultarCargando();
        mostrarRepositorios(response.data);
        mostrarElemento('acciones');
    } catch (error) {
        if (error.status === 404) {
            mostrarError('Usuario inexistente!');
        } else if (error.status === 401) {
            mostrarError('Error al autenticar!');
        } else {
            mostrarError(`Se generó un error: ${error.message}`);
        }
    }
}

function mostrarRepositorios(repos) {
    const reposContainer = document.getElementById('reposContainer');
    if (repos.length === 0) {
        mostrarError("El usuario no tiene repositorios");
        return;
    }

    reposContainer.innerHTML = '';

    repos.forEach(repo => {
        const repoCard = document.createElement('div');
        repoCard.className = 'repo-card';

        repoCard.innerHTML = `
            <div class="repo-name">
                <a href="${repo.html_url}" target="_blank">${repo.name}</a>
            </div>
            <div class="repo-description">
                ${repo.description || 'Sin descripción'}
            </div>
            <div class="repo-stats">
                <div class="repo-stat">
                    <span>⭐</span> ${repo.stargazers_count}
                </div>
                <div class="repo-stat">
                    <span>🍴</span> ${repo.forks_count}
                </div>
                <div class="repo-stat">
                    ${repo.language || 'N/A'}
                </div>
            </div>
            <div style="display:flex">
                <button type="button" class="addButton" onclick="mostrarElemento('addFileForm');repoActual='${repo.name}'">Agregar Archivo</button>
                <button type="button" class="deleteButton" onclick="mostrarElemento('deleteFileForm');repoActual='${repo.name}'">Eliminar Archivo</button>
            </div>
        `;

        reposContainer.appendChild(repoCard);
    });
}

function mostrarConfirmacion(mensaje) {
    const successMessage = document.getElementById('successMessage');
    successMessage.textContent = mensaje;
    successMessage.style.display = 'block';
}

function ocultarConfimacion() {
    const successMessage = document.getElementById('successMessage');
    successMessage.style.display = 'none';
}

function mostrarError(mensaje) {

    errorMessage.textContent = mensaje;
    errorMessage.style.display = 'block';
}

function ocultarError() {
    errorMessage.style.display = '';
}

function mostrarCargando() {
    loading.style.display = 'block';
}

function ocultarCargando() {
    loading.style.display = '';
}

function ocultarElemento(id) {
    const elemento = document.getElementById(id);
    elemento.style.display = 'none';
}

function mostrarElemento(id) {
    const elemento = document.getElementById(id);
    elemento.style.display = 'block';
}

// async function crearRepositorio() {
//     const newRepoName = document.getElementById('newRepoName');
//     const newRepoDesc = document.querySelector('#newRepoDesc');
//     const newRepoPrivate = document.getElementById('newRepoPrivate');
//     const endPoint = 'https://api.github.com/user/repos';
//     const method = 'POST';
//     const headers = datosAutentication();

//     if (newRepoName !== '') {
//         const data = {
//             name: newRepoName.value,
//             description: newRepoDesc.value,
//             private: newRepoPrivate.value === 'true' ? true : false
//         }

//         const response = await fetch(`${endPoint}`,
//             {
//                 headers,
//                 method,
//                 body: JSON.stringify(data)
//             });

//         if (!response.ok) {
//             mostrarError("No fue posible crear el repositorio");
//         }

//         newRepoName.value = '';
//         newRepoDesc.value = '';
//         newRepoPrivate.value = 'false';
//         ocultarElemento('createRepoForm');

//         await buscarRepositorios();
//     }
// }

async function crearRepositorio() {
    const newRepoName = document.getElementById('newRepoName');
    const newRepoDesc = document.querySelector('#newRepoDesc');
    const newRepoPrivate = document.getElementById('newRepoPrivate');
    const endPoint = '/user/repos';

    if (newRepoName != '') {
        const data = {
            name: newRepoName.value,
            description: newRepoDesc.value,
            private: newRepoPrivate.value === 'true' ? true : false
        }

        const axiosInstance = crearInstanciaAxios();

        try {
            await axiosInstance.post(endPoint, data);

            setTimeout(() => {
                newRepoName.value = '';
                newRepoDesc.value = '';
                newRepoPrivate.value = 'false';
                ocultarElemento('createRepoForm');
                buscarRepositorios();
            }, 2 * 1000);

        } catch (error) {
            mostrarError("No fue posible crear el repositorio");
        }
    }

}

// async function agregarArchivoRepo() {
//     const path = document.getElementById('filePath');

//     if (path !== '') {
//         const endPoint = `https://api.github.com/repos/${searchInput.value}/${repoActual}/contents/${path.value}`;
//         const method = 'PUT';
//         const headers = datosAutentication();
//         const fileContent = document.getElementById('fileContent');
//         const fileCommitMsg = document.getElementById('fileCommitMsg');

//         const data = {
//             message: fileCommitMsg.value,
//             content: btoa(unescape(encodeURIComponent(fileContent.value)))
//         };

//         const response = await fetch(`${endPoint}`,
//             {
//                 headers,
//                 method,
//                 body: JSON.stringify(data)
//             });

//         if (!response.ok) {
//             mostrarError("No fue posible agregar el archivo al repositorio");
//             return;
//         }

//         mostrarConfirmacion('Archivo subido exitosamente');
//         path.value = '';
//         fileContent.value = '';
//         fileCommitMsg.value = '';


//         ocultarElemento('addFileForm');
//     }

// }

async function agregarArchivoRepo() {
    const path = document.getElementById('filePath');

    if (path !== '') {
        const fileContent = document.getElementById('fileContent');
        const fileCommitMsg = document.getElementById('fileCommitMsg');

        const data = {
            message: fileCommitMsg.value,
            content: btoa(unescape(encodeURIComponent(fileContent.value)))
        };
        const endPoint = `/repos/${searchInput.value}/${repoActual}/contents/${path.value}`;

        const axiosInstance = crearInstanciaAxios();

        try {
            await axiosInstance.put(endPoint, data);
            mostrarConfirmacion('Archivo subido exitosamente');
            path.value = '';
            fileContent.value = '';
            fileCommitMsg.value = '';

            ocultarElemento('addFileForm');

        } catch (error) {
            mostrarError("No fue posible agregar el archivo al repositorio");
        }
    }
}

async function obtenerSHAArchivoRepositorio(path) {
    if (path !== '') {
        const endPoint = `https://api.github.com/repos/${searchInput.value}/${repoActual}/contents/${path}`;

        const headers = datosAutentication();

        const response = await fetch(`${endPoint}`,
            {
                headers
            });

        if (!response.ok) {
            return false;
        }

        const data = await response.json();

        return data['sha'];
    }
}

// async function borrarArchivoRepositorio() {
//     const path = document.getElementById('delFilePath');

//     if (path !== '') {
//         const endPoint = `https://api.github.com/repos/${searchInput.value}/${repoActual}/contents/${path.value}`;
//         const method = 'DELETE';
//         const headers = datosAutentication();

//         const delCommitMsg = document.getElementById('delCommitMsg');
//         const sha = await obtenerSHAArchivoRepositorio(path.value);

//         const data = {
//             message: delCommitMsg.value,
//             sha
//         };

//         const response = await fetch(`${endPoint}`,
//             {
//                 headers,
//                 method,
//                 body: JSON.stringify(data)
//             });

//         if (!response.ok) {
//             mostrarError("No se pudo borrar el archivo");
//             return;
//         }

//         mostrarConfirmacion("Archivo borrado con éxito");

//         path.value = '';
//         delCommitMsg.value = '';
//         ocultarElemento('deleteFileForm');
//     }
// }

async function borrarArchivoRepositorio() {
    const path = document.getElementById('delFilePath');

    if (path !== '') {
        const endPoint = `/repos/${searchInput.value}/${repoActual}/contents/${path.value}`;

        const delCommitMsg = document.getElementById('delCommitMsg');
        const sha = await obtenerSHAArchivoRepositorio(path.value);

        const data = {
            message: delCommitMsg.value,
            sha
        };

        const axiosInstance = crearInstanciaAxios();

        try {
            await axiosInstance.delete(endPoint, {
                data
            });

            mostrarConfirmacion("Archivo borrado con éxito");

            path.value = '';
            delCommitMsg.value = '';
            ocultarElemento('deleteFileForm');
        } catch (error) {
            mostrarError("No se pudo borrar el archivo");
        }
    }
}


function demoEventLoop() {
    clearDemoOutput();
    appentToDemoOutput("Operación 1");

    buscarRepositorios().then((value) => {
        appentToDemoOutput("Operación 3");
        setTimeout(() => {
            ocultarError();
            appentToDemoOutput("Operación 2");
        }, 5 * 1000);
    });
    appentToDemoOutput("Operación 4");
}

function demoSetInterval() {
    clearDemoOutput();
    appentToDemoOutput("Iniciando operación");
    idIntervalo = setInterval(() => {
        appentToDemoOutput("Iniciando búsqueda");
        buscarRepositorios().then((value) => {
            appentToDemoOutput("Finalicé la búsqueda");

        });
    }, 5 * 1000);
    appentToDemoOutput(`El id de la operación periodica es: ${idIntervalo}`);
    buscarRepositorios().then((value) => {
        appentToDemoOutput("La primera búsqueda");

    });
    appentToDemoOutput("Finalizando operación");
}

function demoClearInterval() {
    appentToDemoOutput("Finalizando operación periódica");
    clearInterval(idIntervalo);
    appentToDemoOutput(`Finalizó la operación periódica con id ${idIntervalo}`);
}

function clearDemoOutput() {
    demoOutput.textContent = '';
}

function appentToDemoOutput(text) {
    const timestamp = new Date().toLocaleTimeString();
    demoOutput.textContent += `[${timestamp}] ${text}\n`;
    demoOutput.scrollTop = demoOutput.scrollHeight;
}
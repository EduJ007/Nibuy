import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-analytics.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA9a8HzMqqch1A_B7cwQNwCSIIeSzKaGBE",
  authDomain: "nibuy-banco-de-dados.firebaseapp.com",
  projectId: "nibuy-banco-de-dados",
  storageBucket: "nibuy-banco-de-dados.firebasestorage.app",
  messagingSenderId: "639899119190",
  appId: "1:639899119190:web:d0906974aca3f6faaed5f7",
  measurementId: "G-STNRE4D4VQ"
};

const app = initializeApp(firebaseConfig);

const ehAmbienteLocal =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

if (!ehAmbienteLocal) {
  try {
    getAnalytics(app);
  } catch (erroAnalytics) {
    console.warn("Analytics não inicializado:", erroAnalytics);
  }
}

const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Elementos do cabeçalho, barra mobile e modal
const blocoUsuario = document.querySelector(".perfil-header");
const botaoPerfilMobile = document.getElementById("mobile-perfil");
const nomeHeaderSpan = blocoUsuario ? blocoUsuario.querySelector("span") : null;
const nomeUsuarioMobile = document.getElementById("nome-usuario-mobile");
const fotoHeader = blocoUsuario ? blocoUsuario.querySelector("img") : null;
const fotoMobile = document.querySelector(".foto-barra-mobile");

const modalAuth = document.getElementById("modal-auth");
const fecharModalAuth = document.getElementById("fechar-modal-auth");
const areaAuthForms = document.getElementById("area-auth-forms");
const areaPerfilLogado = document.getElementById("area-perfil-logado");
const abasAuth = document.querySelectorAll(".aba-auth");
const formLogin = document.getElementById("form-login");
const formCadastro = document.getElementById("form-cadastro");
const msgAuth = document.getElementById("msg-auth");
const btnGoogleAuth = document.getElementById("btn-google-auth");
const btnEsqueciSenha = document.getElementById("btn-esqueci-senha");

const formEditarPerfil = document.getElementById("form-editar-perfil");
const inputEditarNome = document.getElementById("editar-nome");
const inputEditarEmail = document.getElementById("editar-email");
const modalFotoPerfil = document.getElementById("modal-foto-perfil");
const inputFotoPerfil = document.getElementById("input-foto-perfil");
const btnSairConta = document.getElementById("btn-sair-conta");

const FOTO_PADRAO = "imagens/perfil.png";

let usuarioAtual = null;
let nomePerfilAtual = "Seu Usuário";

function definirMensagemAuth(texto, tipo = "erro") {
  if (!msgAuth) return;
  msgAuth.textContent = texto;
  msgAuth.classList.remove("sucesso", "erro");
  if (texto) {
    msgAuth.classList.add(tipo === "sucesso" ? "sucesso" : "erro");
  }
}

function atualizarTelaUsuario(nome, foto) {
  const texto = nome && nome.trim() ? nome.trim() : "Seu Usuário";
  const imagem = foto || FOTO_PADRAO;

  nomePerfilAtual = texto;
  if (nomeHeaderSpan) nomeHeaderSpan.textContent = texto;
  if (nomeUsuarioMobile) nomeUsuarioMobile.textContent = texto;
  if (fotoHeader) fotoHeader.src = imagem;
  if (fotoMobile) fotoMobile.src = imagem;
  if (modalFotoPerfil) modalFotoPerfil.src = imagem;
}

function abrirModalPerfil() {
  if (!modalAuth) return;
  definirMensagemAuth("");

  if (usuarioAtual) {
    if (areaAuthForms) areaAuthForms.hidden = true;
    if (areaPerfilLogado) areaPerfilLogado.hidden = false;
    if (inputEditarNome) {
      inputEditarNome.value =
        nomePerfilAtual !== "Seu Usuário"
          ? nomePerfilAtual
          : usuarioAtual.displayName || "";
    }
    if (inputEditarEmail) {
      inputEditarEmail.value = usuarioAtual.email || "";
    }
    if (modalFotoPerfil) {
      modalFotoPerfil.src =
        (fotoHeader && fotoHeader.src) || usuarioAtual.photoURL || FOTO_PADRAO;
    }
  } else {
    if (areaAuthForms) areaAuthForms.hidden = false;
    if (areaPerfilLogado) areaPerfilLogado.hidden = true;
  }

  modalAuth.hidden = false;
  modalAuth.classList.add("aberto");
}

function fecharModal() {
  if (!modalAuth) return;
  modalAuth.classList.remove("aberto");
  modalAuth.hidden = true;
}

if (blocoUsuario) blocoUsuario.addEventListener("click", abrirModalPerfil);
if (botaoPerfilMobile) botaoPerfilMobile.addEventListener("click", abrirModalPerfil);
if (fecharModalAuth) fecharModalAuth.addEventListener("click", fecharModal);

if (modalAuth) {
  modalAuth.addEventListener("click", (e) => {
    if (e.target === modalAuth) fecharModal();
  });
}

abasAuth.forEach((aba) => {
  aba.addEventListener("click", () => {
    abasAuth.forEach((b) => b.classList.remove("ativa"));
    aba.classList.add("ativa");
    definirMensagemAuth("");

    const ehLogin = aba.dataset.aba === "login";
    if (formLogin) formLogin.hidden = !ehLogin;
    if (formCadastro) formCadastro.hidden = ehLogin;
  });
});

// Monitora login/logout automaticamente
onAuthStateChanged(auth, async (user) => {
  usuarioAtual = user;

  if (!user) {
    atualizarTelaUsuario("Seu Usuário", FOTO_PADRAO);
    return;
  }

  let nome = user.displayName || user.email;
  let foto = user.photoURL || FOTO_PADRAO;

  try {
    const ref = doc(db, "usuarios", user.uid);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      const dados = snap.data();
      if (dados.nome) nome = dados.nome;
      if (dados.fotoUrl) foto = dados.fotoUrl;
    } else {
      await setDoc(
        ref,
        {
          nome,
          email: user.email,
          fotoUrl: user.photoURL || "",
          criadoEm: Date.now()
        },
        { merge: true }
      );
    }
  } catch (erro) {
    console.error("Erro ao carregar perfil no Firestore:", erro);
  }

  atualizarTelaUsuario(nome, foto);
});

// Redefinir senha por e-mail
if (btnEsqueciSenha) {
  btnEsqueciSenha.addEventListener("click", async () => {
    definirMensagemAuth("");
    const campoEmail = document.getElementById("login-email");
    const email = campoEmail ? campoEmail.value.trim() : "";

    if (!email) {
      definirMensagemAuth("Digite o seu e-mail no campo acima para redefinir a senha.", "erro");
      if (campoEmail) campoEmail.focus();
      return;
    }

    btnEsqueciSenha.disabled = true;

    try {
      await sendPasswordResetEmail(auth, email);
      definirMensagemAuth(
        "Enviámos um link de redefinição para o seu e-mail. Verifique também o spam.",
        "sucesso"
      );
    } catch (erro) {
      if (erro.code === "auth/invalid-email") {
        definirMensagemAuth("Digite um e-mail válido.", "erro");
      } else if (erro.code === "auth/user-not-found") {
        definirMensagemAuth("Não encontrámos nenhuma conta com esse e-mail.", "erro");
      } else {
        definirMensagemAuth("Não foi possível enviar o e-mail de redefinição.", "erro");
      }
      console.error("Erro ao redefinir senha:", erro);
    } finally {
      btnEsqueciSenha.disabled = false;
    }
  });
}

// Entrar ou Cadastrar com Google
if (btnGoogleAuth) {
  btnGoogleAuth.addEventListener("click", async () => {
    definirMensagemAuth("");
    btnGoogleAuth.disabled = true;

    try {
      const resultado = await signInWithPopup(auth, googleProvider);
      const user = resultado.user;

      const ref = doc(db, "usuarios", user.uid);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        await setDoc(ref, {
          nome: user.displayName || user.email,
          email: user.email,
          fotoUrl: user.photoURL || "",
          criadoEm: Date.now()
        });
      }

      const dadosSalvos = snap.exists() ? snap.data() : {};
      atualizarTelaUsuario(
        dadosSalvos.nome || user.displayName || user.email,
        dadosSalvos.fotoUrl || user.photoURL || FOTO_PADRAO
      );
      fecharModal();
    } catch (erro) {
      if (erro.code === "auth/popup-closed-by-user") {
        definirMensagemAuth("Janela do Google fechada antes de concluir.", "erro");
      } else if (erro.code === "auth/unauthorized-domain") {
        definirMensagemAuth("Adicione este domínio em Domínios autorizados no Firebase.", "erro");
      } else {
        definirMensagemAuth("Não foi possível entrar com o Google.", "erro");
      }
      console.error("Erro no login com Google:", erro);
    } finally {
      btnGoogleAuth.disabled = false;
    }
  });
}

// Cadastro com E-mail e Senha
if (formCadastro) {
  formCadastro.addEventListener("submit", async (e) => {
    e.preventDefault();
    definirMensagemAuth("");

    const botaoSubmit = formCadastro.querySelector("button[type='submit']");
    const nome = document.getElementById("cadastro-nome").value.trim();
    const email = document.getElementById("cadastro-email").value.trim();
    const senha = document.getElementById("cadastro-senha").value;

    if (!nome || !email || !senha) {
      definirMensagemAuth("Preencha todos os campos.", "erro");
      return;
    }

    if (botaoSubmit) botaoSubmit.disabled = true;

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, senha);
      await updateProfile(cred.user, { displayName: nome });
      await setDoc(doc(db, "usuarios", cred.user.uid), {
        nome,
        email,
        criadoEm: Date.now()
      });

      formCadastro.reset();
      atualizarTelaUsuario(nome, FOTO_PADRAO);
      fecharModal();
    } catch (erro) {
      if (erro.code === "auth/email-already-in-use") {
        definirMensagemAuth("Esse e-mail já está cadastrado.", "erro");
      } else if (erro.code === "auth/weak-password") {
        definirMensagemAuth("A senha precisa ter pelo menos 6 caracteres.", "erro");
      } else if (erro.code === "auth/invalid-email") {
        definirMensagemAuth("Digite um e-mail válido.", "erro");
      } else {
        definirMensagemAuth("Não foi possível criar a conta.", "erro");
      }
      console.error("Erro no cadastro:", erro);
    } finally {
      if (botaoSubmit) botaoSubmit.disabled = false;
    }
  });
}

// Login com E-mail e Senha
if (formLogin) {
  formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    definirMensagemAuth("");

    const botaoSubmit = formLogin.querySelector("button[type='submit']");
    const email = document.getElementById("login-email").value.trim();
    const senha = document.getElementById("login-senha").value;

    if (botaoSubmit) botaoSubmit.disabled = true;

    try {
      await signInWithEmailAndPassword(auth, email, senha);
      formLogin.reset();
      fecharModal();
    } catch (erro) {
      definirMensagemAuth("E-mail ou senha inválidos.", "erro");
      console.error("Erro no login:", erro);
    } finally {
      if (botaoSubmit) botaoSubmit.disabled = false;
    }
  });
}

// Pré-visualização de foto escolhida no perfil
if (inputFotoPerfil) {
  inputFotoPerfil.addEventListener("change", (e) => {
    const arquivo = e.target.files && e.target.files[0];
    if (!arquivo) return;

    const urlTemporaria = URL.createObjectURL(arquivo);
    if (modalFotoPerfil) modalFotoPerfil.src = urlTemporaria;
    if (fotoHeader) fotoHeader.src = urlTemporaria;
    if (fotoMobile) fotoMobile.src = urlTemporaria;
  });
}

// Salvar alterações do perfil (nome)
if (formEditarPerfil) {
  formEditarPerfil.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!usuarioAtual) return;

    const botaoSubmit = formEditarPerfil.querySelector("button[type='submit']");
    const novoNome = inputEditarNome ? inputEditarNome.value.trim() : "";
    if (!novoNome) return;

    if (botaoSubmit) botaoSubmit.disabled = true;

    try {
      await updateProfile(usuarioAtual, { displayName: novoNome });
      await setDoc(
        doc(db, "usuarios", usuarioAtual.uid),
        { nome: novoNome, email: usuarioAtual.email },
        { merge: true }
      );
      atualizarTelaUsuario(
        novoNome,
        (modalFotoPerfil && modalFotoPerfil.src) || FOTO_PADRAO
      );
      fecharModal();
    } catch (erro) {
      console.error("Erro ao salvar nome:", erro);
    } finally {
      if (botaoSubmit) botaoSubmit.disabled = false;
    }
  });
}

// Sair da conta
if (btnSairConta) {
  btnSairConta.addEventListener("click", async () => {
    try {
      await signOut(auth);
      fecharModal();
    } catch (erro) {
      console.error("Erro ao sair:", erro);
    }
  });
}
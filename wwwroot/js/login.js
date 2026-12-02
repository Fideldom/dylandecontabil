(() => {
    "use strict";

    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => [...document.querySelectorAll(selector)];

    const USERS_KEY = "dylande.contabil.users";
    const COMPANIES_KEY = "dylande.contabil.companies";
    const SESSION_KEY = "dylande.contabil.session";

    const form = $("#loginForm");
    const email = $("#email");
    const password = $("#password");
    const loginError = $("#loginError");

    const registerModal = $("#registerModal");
    const companyModal = $("#companyModal");

    function read(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch {
            return [];
        }
    }

    function write(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function showError(element, message) {
        if (!element) return;

        element.textContent = message;
        element.classList.toggle("show", Boolean(message));
    }

    function openModal(modal) {
        if (!modal) return;

        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeModal(modal) {
        if (!modal) return;

        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");

        if ($$(".modal-backdrop.open").length === 0) {
            document.body.style.overflow = "";
        }
    }

    function createSession(account) {
        const session = {
            name: account.name,
            email: account.email
        };

        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    $("#togglePassword")?.addEventListener("click", () => {
        const button = $("#togglePassword");
        const icon = button.querySelector("i");
        const visible = password.type === "text";

        password.type = visible ? "password" : "text";
        button.setAttribute(
            "aria-label",
            visible ? "Mostrar palavra-passe" : "Ocultar palavra-passe"
        );

        icon.className = visible ? "bi bi-eye" : "bi bi-eye-slash";
    });

    form?.addEventListener("submit", (event) => {
        event.preventDefault();
        showError(loginError, "");

        const userEmail = email.value.trim().toLowerCase();
        const userPassword = password.value;

        if (!userEmail || !userPassword) {
            showError(loginError, "Preencha os dados de acesso.");
            return;
        }

        const account = read(USERS_KEY).find(
            (user) =>
                user.email.toLowerCase() === userEmail &&
                user.password === userPassword
        );

        if (!account) {
            showError(loginError, "E-mail ou palavra-passe incorrectos.");
            return;
        }

        createSession(account);
        form.reset();
        openModal(companyModal);
    });

    $("#forgotLink")?.addEventListener("click", (event) => {
        event.preventDefault();
        showError(
            loginError,
            "Para recuperar o acesso, será necessário configurar o serviço de recuperação na fase de autenticação."
        );
    });

    $("#registerLink")?.addEventListener("click", () => {
        $("#registerForm")?.reset();
        showError($("#registerError"), "");
        openModal(registerModal);
    });

    $("#registerForm")?.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = $("#registerName").value.trim();
        const newEmail = $("#registerEmail").value.trim().toLowerCase();
        const newPassword = $("#registerPassword").value;
        const confirmation = $("#registerConfirm").value;
        const error = $("#registerError");
        const users = read(USERS_KEY);

        showError(error, "");

        if (!name || !newEmail || !newPassword || !confirmation) {
            showError(error, "Preencha todos os campos.");
            return;
        }

        if (!newEmail.includes("@")) {
            showError(error, "Introduza um e-mail válido.");
            return;
        }

        if (newPassword.length < 6) {
            showError(error, "A palavra-passe deve ter pelo menos 6 caracteres.");
            return;
        }

        if (newPassword !== confirmation) {
            showError(error, "As palavras-passe não coincidem.");
            return;
        }

        if (users.some((user) => user.email.toLowerCase() === newEmail)) {
            showError(error, "Já existe um acesso com este e-mail.");
            return;
        }

        users.push({
            name,
            email: newEmail,
            password: newPassword
        });

        write(USERS_KEY, users);

        email.value = newEmail;
        password.value = newPassword;

        closeModal(registerModal);
        showError(loginError, "Acesso criado. Pode entrar.");
    });

    $("#companyForm")?.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = $("#companyName").value.trim();
        const nif = $("#companyNif").value.trim();
        const error = $("#companyError");
        const companies = read(COMPANIES_KEY);

        showError(error, "");

        if (!name || !nif) {
            showError(error, "Preencha o nome da empresa e o NIF.");
            return;
        }

        const exists = companies.some(
            (company) => company.nif.toLowerCase() === nif.toLowerCase()
        );

        if (exists) {
            showError(error, "Já existe uma empresa com este NIF.");
            return;
        }

        companies.push({
            id: crypto.randomUUID(),
            name,
            nif
        });

        write(COMPANIES_KEY, companies);

        const company = encodeURIComponent(name);
        window.location.href = `/Home/Dashboard?empresa=${company}`;
    });

    $$("[data-close]").forEach((button) => {
        button.addEventListener("click", () => {
            closeModal(document.getElementById(button.dataset.close));
        });
    });

    $$(".modal-backdrop").forEach((modal) => {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                closeModal(modal);
            }
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            $$(".modal-backdrop.open").forEach(closeModal);
        }
    });
})();

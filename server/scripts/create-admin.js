// Creates an admin account (or resets its password if it already exists).
// Usage: npm run create-admin -- <username>
// The password is asked interactively (hidden). For automation, it can be
// passed with the ADMIN_PASSWORD environment variable instead.
const readline = require("node:readline");
const store = require("../db");
const { createOrUpdateUser } = require("../auth");

const MIN_LENGTH = 10;

function askHidden(question) {
    return new Promise(resolve => {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
        rl.question(question, answer => {
            rl.close();
            process.stdout.write("\n");
            resolve(answer);
        });
        // Hide what is typed.
        rl._writeToOutput = text => {
            if (text.startsWith(question)) rl.output.write(question);
        };
    });
}

(async () => {
    const username = (process.argv[2] || "").trim();
    if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
        console.error("Usage: npm run create-admin -- <username>  (3-32 chars: letters, digits, _ . -)");
        process.exit(1);
    }

    let password = process.env.ADMIN_PASSWORD;
    if (!password) {
        password = await askHidden("Password: ");
        const confirm = await askHidden("Confirm password: ");
        if (password !== confirm) {
            console.error("Passwords do not match.");
            process.exit(1);
        }
    }
    if (password.length < MIN_LENGTH) {
        console.error(`Password must be at least ${MIN_LENGTH} characters.`);
        process.exit(1);
    }

    await store.init();
    const result = await createOrUpdateUser(username, password);
    await store.close();
    console.log(result === "created"
        ? `Admin "${username}" created.`
        : `Password of "${username}" updated (existing sessions were logged out).`);
})();

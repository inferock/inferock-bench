import { randomUUID } from "node:crypto";
import { chmod, mkdir, open, rename, unlink } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
export const PRIVATE_DIR_MODE = 0o700;
export const PRIVATE_FILE_MODE = 0o600;
export async function ensurePrivateDir(path) {
    await mkdir(path, { recursive: true, mode: PRIVATE_DIR_MODE });
    await chmod(path, PRIVATE_DIR_MODE);
}
export async function writePrivateTextFile(path, content, options = {}) {
    const parent = dirname(path);
    if (options.privateParent === false) {
        await mkdir(parent, { recursive: true, mode: PRIVATE_DIR_MODE });
    }
    else {
        await ensurePrivateDir(parent);
    }
    if (options.flag === "a") {
        const file = await open(path, "a", PRIVATE_FILE_MODE);
        try {
            await file.chmod(PRIVATE_FILE_MODE);
            await file.writeFile(content, "utf8");
        }
        finally {
            await file.close();
        }
        return;
    }
    const temporaryPath = join(parent, `.${basename(path)}.${process.pid}.${randomUUID()}.tmp`);
    let temporaryExists = false;
    try {
        const file = await open(temporaryPath, "wx", PRIVATE_FILE_MODE);
        temporaryExists = true;
        try {
            await file.chmod(PRIVATE_FILE_MODE);
            await file.writeFile(content, "utf8");
            await file.sync();
        }
        finally {
            await file.close();
        }
        await rename(temporaryPath, path);
        temporaryExists = false;
        await syncDirectory(parent);
    }
    finally {
        if (temporaryExists)
            await unlink(temporaryPath).catch(() => undefined);
    }
}
async function syncDirectory(path) {
    if (process.platform === "win32")
        return;
    const directory = await open(path, "r");
    try {
        await directory.sync();
    }
    finally {
        await directory.close();
    }
}
//# sourceMappingURL=private-files.js.map
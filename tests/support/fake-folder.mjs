// An in-memory stand-in for the File System Access API, covering what
// extension/app/files.js calls. `fail` maps a file name to the method that throws.

const domError = (name) => Object.assign(new Error(name), { name });

export class FakeFile {
  kind = 'file';
  constructor(name, text = name, { lastModified = 1, fail } = {}) {
    Object.assign(this, { name, text, lastModified, fail });
  }
  async getFile() {
    if (this.fail === 'getFile') throw domError('NotFoundError');
    const file = new Blob([this.text]);
    file.lastModified = this.lastModified;
    return file;
  }
  async createWritable() {
    const chunks = [];
    const fail = this.fail;
    return new WritableStream({
      write(chunk) {
        if (fail === 'write') throw domError('QuotaExceededError');
        chunks.push(chunk);
      },
      close: async () => { this.text = await new Blob(chunks).text(); },
    });
  }
}

export class FakeFolder {
  kind = 'directory';
  constructor(name, entries = [], { fail = {} } = {}) {
    this.name = name;
    this.entries = new Map(entries.map((entry) => [entry.name, entry]));
    this.fail = fail;
  }
  names() { return [...this.entries.keys()]; }
  async *values() { yield* this.entries.values(); }
  async getFileHandle(name, { create = false } = {}) {
    if (this.fail.getFileHandle) throw domError(this.fail.getFileHandle);
    const found = this.entries.get(name);
    if (found?.kind === 'directory') throw domError('TypeMismatchError');
    if (found) return found;
    if (!create) throw domError('NotFoundError');
    const file = new FakeFile(name, '', { fail: this.fail.write ? 'write' : undefined });
    this.entries.set(name, file);
    return file;
  }
  async getDirectoryHandle(name, { create = false } = {}) {
    if (!this.entries.has(name)) {
      if (!create) throw domError('NotFoundError');
      this.entries.set(name, new FakeFolder(name));
    }
    return this.entries.get(name);
  }
  async removeEntry(name) {
    if (!this.entries.delete(name)) throw domError('NotFoundError');
  }
  async queryPermission() { return 'granted'; }
}

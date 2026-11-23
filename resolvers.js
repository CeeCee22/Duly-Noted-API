import fs from "fs/promises";
import cuid from "cuid";

const NOTES_FILE = "./notes.json";

async function readNotes() {
    try{
        const data = await fs.readFile(NOTES_FILE, "utf-8");
        return JSON.parse(data);
    }catch (err) {
        console.error("Error reading notes:", err);
        return [];
    }
}

async function writeNotes(notes){
    try{
        await fs.writeFile(NOTES_FILE, JSON.stringify(notes, null, 2), "utf-8");
    }catch (err){
        console.error("Error writing notes:", err);
    }
}

export default {
    Mutation: {
        async createNote(_, args){
            const {note} = args;
            const newNote = { ...note };

            if (!newNote.id) {
                newNote.id = cuid();
            }

            if (!newNote.createdAt) {
                const now = new Date();
                newNote.createdAt = now.toISOString();
            }

            newNote.updatedAt = newNote.createdAt;

            if(typeof newNote.archived !== "boolean") {
                newNote.archived = false;
            }

            const notes = await readNotes();
            notes.push(newNote);
            await writeNotes(notes);

            return newNote;
        },

        async updateNote(_, args){
            const {note} = args;
            const notes = await readNotes();
            const existingNote = notes.find((note) => note.id === args.id);

            if(!existingNote){
                throw new Error("Note not found");
            }

            if(typeof note.archived === "boolean"){
                existingNote.archived = note.archived;
            }

            if(typeof note.text === "string"){
                existingNote.text = note.text;
            }

            existingNote.updatedAt = new Date().toISOString();

            await writeNotes(notes);

            return existingNote;
        },

        async deleteNote(_, args){
            const notes = await readNotes();
            const note = notes.find((note) => note.id === args.id);

            if(!note){
                throw new Error("Note not found");
            }

            const noteIndex = notes.indexOf(note);
            notes.splice(noteIndex, 1);

            await writeNotes(notes);

            return note;
        }
    },

    Query: {
        async note(_, args) {
            const notes = await readNotes();

            return notes.find((note) => note.id === args.id);
        },

        async notes(_, args) {
            const {includeArchived} = args;
            const notes = await readNotes();

            if(includeArchived === true){
                return notes;
            }

            return notes.filter((note) => !note.archived);
        }
    }
}
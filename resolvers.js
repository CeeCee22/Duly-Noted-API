import cuid from "cuid";

const savedNotes = [];

export default {
    Mutation: {
        createNote(_, args){
            const { note } = args;
            const newNote = { ...note };

            if (!newNote.id) {
                newNote.id = cuid();
            }

            if (!newNote.createdAt) {
                const now = new Date();
                newNote.createdAt = now.toISOString();
            }

            if(typeof newNote.archived !== "boolean") {
                newNote.archived = false;
            }

            savedNotes.push(newNote);

            return newNote;
        },

        updateNote(_, args){
            const {note} = args;
            const existingNote = savedNotes.find((note) => note.id === args.id);

            if(!existingNote){
                throw new Error("Note not found");
            }

            if(typeof note.archived === "boolean"){
                existingNote.archived = note.archived;
            }

            if(typeof note.text === "string"){
                existingNote.text = note.text;
            }

            return existingNote;
        },

        deleteNote(_, args){
            const note = savedNotes.find((note) => note.id === args.id);

            if(!note){
                throw new Error("Note not found");
            }

            const noteIndex = savedNotes.indexOf(note);

            savedNotes.splice(noteIndex, 1);

            return note;
        }
    },

    Query: {
        note(_, args) {
            return savedNotes.find((note) => note.id === args.id);
        },

        notes(_, args) {
            const {includeArchived} = args;

            if(includeArchived === true){
                return savedNotes;
            }

            return savedNotes.filter((note) => !note.archived);
        }
    }
}
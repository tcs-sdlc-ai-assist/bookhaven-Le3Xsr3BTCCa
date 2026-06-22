/**
 * Custom hook managing books and copies in localStorage.
 */
import { useState } from 'react';
import { getItem, setItem } from '../utils/storage';
import { generateId } from '../utils/ids';
import { STORAGE_KEYS, COPY_STATUS } from '../data/constants';

/**
 * Manage the catalog (books + copies) with localStorage persistence.
 * @returns {{
 *   books: Array,
 *   copies: Array,
 *   addBook: function,
 *   updateBook: function,
 *   deleteBook: function,
 *   addCopy: function,
 *   updateCopy: function,
 *   deleteCopy: function,
 *   searchCatalog: function
 * }}
 */
function useCatalogStore() {
  const [books, setBooks] = useState(() => getItem(STORAGE_KEYS.books) || []);
  const [copies, setCopies] = useState(() => getItem(STORAGE_KEYS.copies) || []);

  /**
   * Persist books array to localStorage and update state.
   * @param {Array} nextBooks
   */
  function persistBooks(nextBooks) {
    setBooks(nextBooks);
    setItem(STORAGE_KEYS.books, nextBooks);
  }

  /**
   * Persist copies array to localStorage and update state.
   * @param {Array} nextCopies
   */
  function persistCopies(nextCopies) {
    setCopies(nextCopies);
    setItem(STORAGE_KEYS.copies, nextCopies);
  }

  /**
   * Add a new book to the catalog.
   * @param {{ isbn: string, title: string, author: string, year: number|string }} data
   * @returns {object} The newly created book.
   */
  function addBook(data) {
    const book = {
      id: generateId(),
      isbn: data.isbn || '',
      title: data.title || '',
      author: data.author || '',
      year: data.year || '',
    };
    const nextBooks = [...books, book];
    persistBooks(nextBooks);
    return book;
  }

  /**
   * Update an existing book by id, merging provided data.
   * @param {string} id
   * @param {object} data - Fields to merge.
   * @returns {object|null} The updated book, or null if not found.
   */
  function updateBook(id, data) {
    let updated = null;
    const nextBooks = books.map((book) => {
      if (book.id === id) {
        updated = { ...book, ...data, id };
        return updated;
      }
      return book;
    });
    if (updated) {
      persistBooks(nextBooks);
    }
    return updated;
  }

  /**
   * Delete a book and cascade-delete all associated copies.
   * @param {string} id
   */
  function deleteBook(id) {
    const nextBooks = books.filter((book) => book.id !== id);
    const nextCopies = copies.filter((copy) => copy.book_id !== id);
    persistBooks(nextBooks);
    persistCopies(nextCopies);
  }

  /**
   * Add a new copy for a given book.
   * @param {string} bookId
   * @param {{ barcode: string }} data
   * @returns {object} The newly created copy.
   */
  function addCopy(bookId, data) {
    const copy = {
      id: generateId(),
      book_id: bookId,
      barcode: data.barcode || '',
      status: COPY_STATUS.AVAILABLE,
    };
    const nextCopies = [...copies, copy];
    persistCopies(nextCopies);
    return copy;
  }

  /**
   * Update an existing copy by id, merging provided data.
   * @param {string} id
   * @param {object} data - Fields to merge.
   * @returns {object|null} The updated copy, or null if not found.
   */
  function updateCopy(id, data) {
    let updated = null;
    const nextCopies = copies.map((copy) => {
      if (copy.id === id) {
        updated = { ...copy, ...data, id };
        return updated;
      }
      return copy;
    });
    if (updated) {
      persistCopies(nextCopies);
    }
    return updated;
  }

  /**
   * Delete a copy by id.
   * @param {string} id
   */
  function deleteCopy(id) {
    const nextCopies = copies.filter((copy) => copy.id !== id);
    persistCopies(nextCopies);
  }

  /**
   * Search the catalog by title, author, or isbn (case-insensitive).
   * @param {string} query
   * @returns {Array} Matching books.
   */
  function searchCatalog(query) {
    if (!query || typeof query !== 'string') {
      return books;
    }
    const lower = query.toLowerCase();
    return books.filter((book) => {
      const title = (book.title || '').toLowerCase();
      const author = (book.author || '').toLowerCase();
      const isbn = (book.isbn || '').toLowerCase();
      return title.includes(lower) || author.includes(lower) || isbn.includes(lower);
    });
  }

  return {
    books,
    copies,
    addBook,
    updateBook,
    deleteBook,
    addCopy,
    updateCopy,
    deleteCopy,
    searchCatalog,
  };
}

export default useCatalogStore;

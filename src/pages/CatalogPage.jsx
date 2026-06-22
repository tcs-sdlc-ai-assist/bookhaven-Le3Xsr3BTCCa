import React, { useState, useCallback, useMemo } from 'react';
import useCatalogStore from '../hooks/useCatalogStore';
import { useRole } from '../contexts/RoleContext';
import { useToast } from '../contexts/ToastContext';
import DataTable from '../components/common/DataTable';
import SearchBar from '../components/common/SearchBar';
import Modal from '../components/common/Modal';
import FormField from '../components/common/FormField';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Alert from '../components/common/Alert';
import Icon from '../components/common/Icon';
import { ROLES } from '../data/constants';

/**
 * Initial empty form state for the book add/edit modal.
 */
const EMPTY_BOOK_FORM = { title: '', author: '', isbn: '', year: '' };

/**
 * Validates book form data and returns an errors object.
 * @param {{ title: string, author: string, isbn: string, year: string|number }} form
 * @returns {object} Errors keyed by field name; empty object means valid.
 */
function validateBookForm(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Title is required';
  if (!form.author.trim()) errors.author = 'Author is required';
  if (!form.isbn.trim()) errors.isbn = 'ISBN is required';
  if (!form.year && form.year !== 0) {
    errors.year = 'Year is required';
  } else if (isNaN(Number(form.year)) || Number(form.year) < 0) {
    errors.year = 'Year must be a valid number';
  }
  return errors;
}

/**
 * Validates the copy barcode field.
 * @param {string} barcode
 * @returns {string|undefined} Error message or undefined if valid.
 */
function validateBarcode(barcode) {
  if (!barcode.trim()) return 'Barcode is required';
  return undefined;
}

/**
 * Full catalog management page for BookHaven.
 *
 * Features:
 * - Search/filter books by title, author, or ISBN
 * - DataTable of books with copy count
 * - Staff-only CRUD: add, edit, delete books
 * - Copy management modal per book (view copies, add/delete copies)
 * - EmptyState when no books exist
 * - Toast notifications on mutations
 * - Info alert about local storage
 * - Members see a read-only view
 *
 * @returns {React.ReactElement}
 */
const CatalogPage = () => {
  const {
    books,
    copies,
    addBook,
    updateBook,
    deleteBook,
    addCopy,
    deleteCopy,
    searchCatalog,
  } = useCatalogStore();

  const { role } = useRole();
  const { addToast } = useToast();

  const isStaff = role === ROLES.STAFF;

  /* ── Search state ── */
  const [searchQuery, setSearchQuery] = useState('');

  /* ── Modal visibility state ── */
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCopyOpen, setIsCopyOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleteCopyOpen, setIsDeleteCopyOpen] = useState(false);

  /* ── Selected book / copy ── */
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedCopy, setSelectedCopy] = useState(null);

  /* ── Form data ── */
  const [bookForm, setBookForm] = useState(EMPTY_BOOK_FORM);
  const [bookFormErrors, setBookFormErrors] = useState({});
  const [copyBarcode, setCopyBarcode] = useState('');
  const [copyBarcodeError, setCopyBarcodeError] = useState(undefined);

  /* ── Filtered books ── */
  const filteredBooks = useMemo(
    () => searchCatalog(searchQuery),
    [searchQuery, searchCatalog, books]
  );

  /* ── Copies for selected book ── */
  const bookCopies = useMemo(() => {
    if (!selectedBook) return [];
    return copies.filter((c) => c.book_id === selectedBook.id);
  }, [copies, selectedBook]);

  /**
   * Count copies for a given book id.
   * @param {string} bookId
   * @returns {number}
   */
  const getCopyCount = useCallback(
    (bookId) => copies.filter((c) => c.book_id === bookId).length,
    [copies]
  );

  /* ── Book form change handler ── */
  const handleBookFormChange = useCallback((e) => {
    const { name, value } = e.target;
    setBookForm((prev) => ({ ...prev, [name]: value }));
    setBookFormErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  /* ── Search handler ── */
  const handleSearchChange = useCallback((value) => {
    setSearchQuery(value);
  }, []);

  const handleSearchClear = useCallback(() => {
    setSearchQuery('');
  }, []);

  /* ── Open Add Book modal ── */
  const handleOpenAdd = useCallback(() => {
    setBookForm(EMPTY_BOOK_FORM);
    setBookFormErrors({});
    setIsAddOpen(true);
  }, []);

  /* ── Submit Add Book ── */
  const handleAddBook = useCallback(() => {
    const errors = validateBookForm(bookForm);
    if (Object.keys(errors).length > 0) {
      setBookFormErrors(errors);
      return;
    }
    addBook({
      title: bookForm.title.trim(),
      author: bookForm.author.trim(),
      isbn: bookForm.isbn.trim(),
      year: Number(bookForm.year),
    });
    addToast('Book added successfully', 'success');
    setIsAddOpen(false);
    setBookForm(EMPTY_BOOK_FORM);
    setBookFormErrors({});
  }, [bookForm, addBook, addToast]);

  /* ── Open Edit Book modal ── */
  const handleOpenEdit = useCallback((book) => {
    setSelectedBook(book);
    setBookForm({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      year: book.year !== undefined && book.year !== null ? String(book.year) : '',
    });
    setBookFormErrors({});
    setIsEditOpen(true);
  }, []);

  /* ── Submit Edit Book ── */
  const handleEditBook = useCallback(() => {
    const errors = validateBookForm(bookForm);
    if (Object.keys(errors).length > 0) {
      setBookFormErrors(errors);
      return;
    }
    if (!selectedBook) return;
    updateBook(selectedBook.id, {
      title: bookForm.title.trim(),
      author: bookForm.author.trim(),
      isbn: bookForm.isbn.trim(),
      year: Number(bookForm.year),
    });
    addToast('Book updated successfully', 'success');
    setIsEditOpen(false);
    setSelectedBook(null);
    setBookForm(EMPTY_BOOK_FORM);
    setBookFormErrors({});
  }, [bookForm, selectedBook, updateBook, addToast]);

  /* ── Open Delete Book confirm ── */
  const handleOpenDelete = useCallback((book) => {
    setSelectedBook(book);
    setIsDeleteOpen(true);
  }, []);

  /* ── Confirm Delete Book ── */
  const handleDeleteBook = useCallback(() => {
    if (!selectedBook) return;
    deleteBook(selectedBook.id);
    addToast('Book deleted successfully', 'success');
    setIsDeleteOpen(false);
    setSelectedBook(null);
  }, [selectedBook, deleteBook, addToast]);

  /* ── Open Copy Management modal ── */
  const handleOpenCopies = useCallback((book) => {
    setSelectedBook(book);
    setCopyBarcode('');
    setCopyBarcodeError(undefined);
    setIsCopyOpen(true);
  }, []);

  /* ── Add Copy ── */
  const handleAddCopy = useCallback(() => {
    const error = validateBarcode(copyBarcode);
    if (error) {
      setCopyBarcodeError(error);
      return;
    }
    if (!selectedBook) return;
    addCopy(selectedBook.id, { barcode: copyBarcode.trim() });
    addToast('Copy added successfully', 'success');
    setCopyBarcode('');
    setCopyBarcodeError(undefined);
  }, [copyBarcode, selectedBook, addCopy, addToast]);

  /* ── Open Delete Copy confirm ── */
  const handleOpenDeleteCopy = useCallback((copy) => {
    setSelectedCopy(copy);
    setIsDeleteCopyOpen(true);
  }, []);

  /* ── Confirm Delete Copy ── */
  const handleDeleteCopy = useCallback(() => {
    if (!selectedCopy) return;
    deleteCopy(selectedCopy.id);
    addToast('Copy deleted successfully', 'success');
    setIsDeleteCopyOpen(false);
    setSelectedCopy(null);
  }, [selectedCopy, deleteCopy, addToast]);

  /* ── Book table columns ── */
  const bookColumns = useMemo(() => {
    const cols = [
      { key: 'title', label: 'Title' },
      { key: 'author', label: 'Author' },
      { key: 'isbn', label: 'ISBN' },
      { key: 'year', label: 'Year' },
      {
        key: 'copies',
        label: 'Copies',
        render: (_value, row) => (
          <span className="inline-flex items-center justify-center rounded-full bg-primary-50 text-primary-700 px-2.5 py-0.5 text-xs font-semibold">
            {getCopyCount(row.id)}
          </span>
        ),
      },
    ];

    if (isStaff) {
      cols.push({
        key: 'actions',
        label: 'Actions',
        render: (_value, row) => (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenEdit(row);
              }}
              className="inline-flex items-center justify-center rounded-button p-1.5 text-neutral-500 hover:text-primary-600 hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-primary-300 focus:ring-offset-1 transition-colors duration-150"
              aria-label={`Edit ${row.title}`}
            >
              <Icon name="edit" size={16} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenDelete(row);
              }}
              className="inline-flex items-center justify-center rounded-button p-1.5 text-neutral-500 hover:text-error hover:bg-error-light focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-1 transition-colors duration-150"
              aria-label={`Delete ${row.title}`}
            >
              <Icon name="trash" size={16} />
            </button>
          </div>
        ),
      });
    }

    return cols;
  }, [isStaff, getCopyCount, handleOpenEdit, handleOpenDelete]);

  /* ── Copy table columns ── */
  const copyColumns = useMemo(() => {
    const cols = [
      { key: 'barcode', label: 'Barcode' },
      {
        key: 'status',
        label: 'Status',
        render: (value) => <StatusBadge status={value} />,
      },
    ];

    if (isStaff) {
      cols.push({
        key: 'actions',
        label: 'Actions',
        render: (_value, row) => (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenDeleteCopy(row);
            }}
            className="inline-flex items-center justify-center rounded-button p-1.5 text-neutral-500 hover:text-error hover:bg-error-light focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-1 transition-colors duration-150"
            aria-label={`Delete copy ${row.barcode}`}
          >
            <Icon name="trash" size={16} />
          </button>
        ),
      });
    }

    return cols;
  }, [isStaff, handleOpenDeleteCopy]);

  /* ── Book form fields renderer (shared between add & edit) ── */
  const renderBookForm = () => (
    <div className="space-y-1">
      <FormField
        label="Title"
        name="title"
        type="text"
        required
        placeholder="Enter book title"
        value={bookForm.title}
        onChange={handleBookFormChange}
        error={bookFormErrors.title}
      />
      <FormField
        label="Author"
        name="author"
        type="text"
        required
        placeholder="Enter author name"
        value={bookForm.author}
        onChange={handleBookFormChange}
        error={bookFormErrors.author}
      />
      <FormField
        label="ISBN"
        name="isbn"
        type="text"
        required
        placeholder="Enter ISBN"
        value={bookForm.isbn}
        onChange={handleBookFormChange}
        error={bookFormErrors.isbn}
      />
      <FormField
        label="Year"
        name="year"
        type="number"
        required
        placeholder="Enter publication year"
        value={bookForm.year}
        onChange={handleBookFormChange}
        error={bookFormErrors.year}
      />
    </div>
  );

  /* ── Determine if we have no books at all vs. filtered-empty ── */
  const hasNoBooks = books.length === 0;
  const hasNoResults = !hasNoBooks && filteredBooks.length === 0;

  return (
    <div className="space-y-6">
      {/* ── Page header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Catalog</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Manage your library book collection
          </p>
        </div>
        {isStaff && !hasNoBooks && (
          <Button icon="plus" onClick={handleOpenAdd}>
            Add Book
          </Button>
        )}
      </div>

      {/* ── Info alert ── */}
      <Alert variant="info">
        All catalog data is stored locally in your browser.
      </Alert>

      {/* ── Empty state when no books at all ── */}
      {hasNoBooks && (
        <Card>
          <EmptyState
            icon="book"
            title="No books in catalog"
            description="Add your first book to get started"
            action={
              isStaff ? (
                <Button icon="plus" onClick={handleOpenAdd}>
                  Add Book
                </Button>
              ) : undefined
            }
          />
        </Card>
      )}

      {/* ── Main catalog content ── */}
      {!hasNoBooks && (
        <Card>
          {/* Search bar */}
          <div className="mb-4">
            <SearchBar
              value={searchQuery}
              onChange={handleSearchChange}
              onClear={handleSearchClear}
              placeholder="Search by title, author, or ISBN..."
            />
          </div>

          {/* Filtered-empty state */}
          {hasNoResults && (
            <EmptyState
              icon="search"
              title="No matching books"
              description={`No books match "${searchQuery}". Try a different search term.`}
            />
          )}

          {/* Book table */}
          {!hasNoResults && (
            <DataTable
              columns={bookColumns}
              data={filteredBooks}
              onRowClick={handleOpenCopies}
              emptyMessage="No books found"
              emptyIcon="book"
            />
          )}
        </Card>
      )}

      {/* ── Add Book Modal ── */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => {
          setIsAddOpen(false);
          setBookFormErrors({});
        }}
        title="Add Book"
        size="md"
      >
        {renderBookForm()}
        <div className="flex items-center justify-end gap-3 mt-6">
          <Button
            variant="secondary"
            onClick={() => {
              setIsAddOpen(false);
              setBookFormErrors({});
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddBook}
            disabled={Object.keys(bookFormErrors).length > 0}
          >
            Add Book
          </Button>
        </div>
      </Modal>

      {/* ── Edit Book Modal ── */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setBookFormErrors({});
          setSelectedBook(null);
        }}
        title="Edit Book"
        size="md"
      >
        {renderBookForm()}
        <div className="flex items-center justify-end gap-3 mt-6">
          <Button
            variant="secondary"
            onClick={() => {
              setIsEditOpen(false);
              setBookFormErrors({});
              setSelectedBook(null);
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleEditBook}
            disabled={Object.keys(bookFormErrors).length > 0}
          >
            Save Changes
          </Button>
        </div>
      </Modal>

      {/* ── Delete Book ConfirmDialog ── */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedBook(null);
        }}
        onConfirm={handleDeleteBook}
        title="Delete Book"
        message={
          selectedBook
            ? `Are you sure you want to delete "${selectedBook.title}"? This will also remove all associated copies. This action cannot be undone.`
            : 'Are you sure you want to delete this book?'
        }
        confirmLabel="Delete"
        variant="danger"
      />

      {/* ── Copy Management Modal ── */}
      <Modal
        isOpen={isCopyOpen}
        onClose={() => {
          setIsCopyOpen(false);
          setSelectedBook(null);
          setCopyBarcode('');
          setCopyBarcodeError(undefined);
        }}
        title={selectedBook ? `Copies — ${selectedBook.title}` : 'Copies'}
        size="lg"
      >
        {/* Add copy form (staff only) */}
        {isStaff && (
          <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-end gap-3">
            <div className="flex-1 w-full">
              <FormField
                label="Barcode"
                name="copy-barcode"
                type="text"
                required
                placeholder="Enter barcode"
                value={copyBarcode}
                onChange={(e) => {
                  setCopyBarcode(e.target.value);
                  if (copyBarcodeError) setCopyBarcodeError(undefined);
                }}
                error={copyBarcodeError}
              />
            </div>
            <Button
              icon="plus"
              onClick={handleAddCopy}
              size="md"
              className="mb-4"
            >
              Add Copy
            </Button>
          </div>
        )}

        {/* Copies table */}
        {bookCopies.length === 0 ? (
          <EmptyState
            icon="book"
            title="No copies"
            description="This book has no physical copies yet."
            action={
              isStaff ? (
                <p className="text-sm text-neutral-500">
                  Use the form above to add a copy.
                </p>
              ) : undefined
            }
          />
        ) : (
          <DataTable
            columns={copyColumns}
            data={bookCopies}
            emptyMessage="No copies found"
            emptyIcon="book"
          />
        )}
      </Modal>

      {/* ── Delete Copy ConfirmDialog ── */}
      <ConfirmDialog
        isOpen={isDeleteCopyOpen}
        onClose={() => {
          setIsDeleteCopyOpen(false);
          setSelectedCopy(null);
        }}
        onConfirm={handleDeleteCopy}
        title="Delete Copy"
        message={
          selectedCopy
            ? `Are you sure you want to delete copy with barcode "${selectedCopy.barcode}"? This action cannot be undone.`
            : 'Are you sure you want to delete this copy?'
        }
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
};

export default CatalogPage;

/**
 * Custom hook managing library members in localStorage.
 */
import { useState } from 'react';
import { getItem, setItem } from '../utils/storage';
import { generateId } from '../utils/ids';
import { STORAGE_KEYS, MEMBER_STATUS } from '../data/constants';

/**
 * Basic email format validation.
 * @param {string} email
 * @returns {boolean} True if the email matches a basic pattern.
 */
function isValidEmail(email) {
  if (typeof email !== 'string') {
    return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Manage library members with localStorage persistence.
 * @returns {{
 *   members: Array,
 *   addMember: function,
 *   updateMember: function,
 *   deleteMember: function,
 *   getMember: function
 * }}
 */
function useMemberStore() {
  const [members, setMembers] = useState(() => getItem(STORAGE_KEYS.members) || []);

  /**
   * Persist members array to localStorage and update state.
   * @param {Array} nextMembers
   */
  function persistMembers(nextMembers) {
    setMembers(nextMembers);
    setItem(STORAGE_KEYS.members, nextMembers);
  }

  /**
   * Add a new member. Validates email format before persisting.
   * @param {{ name: string, email: string }} data
   * @returns {object} The newly created member.
   * @throws {Error} If the email format is invalid.
   */
  function addMember(data) {
    if (!isValidEmail(data.email)) {
      throw new Error('Invalid email format');
    }
    const member = {
      id: generateId(),
      name: data.name || '',
      email: data.email,
      status: MEMBER_STATUS.ACTIVE,
    };
    const nextMembers = [...members, member];
    persistMembers(nextMembers);
    return member;
  }

  /**
   * Update an existing member by id, merging provided data.
   * Validates email if it is being changed.
   * @param {string} id
   * @param {object} data - Fields to merge.
   * @returns {object|null} The updated member, or null if not found.
   * @throws {Error} If a new email is provided and its format is invalid.
   */
  function updateMember(id, data) {
    if (data.email !== undefined && !isValidEmail(data.email)) {
      throw new Error('Invalid email format');
    }
    let updated = null;
    const nextMembers = members.map((member) => {
      if (member.id === id) {
        updated = { ...member, ...data, id };
        return updated;
      }
      return member;
    });
    if (updated) {
      persistMembers(nextMembers);
    }
    return updated;
  }

  /**
   * Delete a member by id.
   * @param {string} id
   */
  function deleteMember(id) {
    const nextMembers = members.filter((member) => member.id !== id);
    persistMembers(nextMembers);
  }

  /**
   * Get a member by id.
   * @param {string} id
   * @returns {object|null} The member, or null if not found.
   */
  function getMember(id) {
    return members.find((member) => member.id === id) || null;
  }

  return {
    members,
    addMember,
    updateMember,
    deleteMember,
    getMember,
  };
}

export default useMemberStore;

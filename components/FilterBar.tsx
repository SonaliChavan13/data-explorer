import React from 'react';
import { User } from '../types';
import { Filter } from 'lucide-react';

interface FilterBarProps {
  users: User[];
  selectedUserId: number | null;
  onSelectUser: (id: number | null) => void;
}

const FilterBar: React.FC<FilterBarProps> = ({ users, selectedUserId, onSelectUser }) => {
  return (
    <div className="relative inline-flex items-center">
      <div className="absolute left-3 pointer-events-none text-gray-500">
        <Filter className="w-4 h-4" />
      </div>
      <select
        className="appearance-none bg-white border border-gray-300 text-gray-700 py-2 pl-10 pr-8 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-medium w-full sm:w-64 cursor-pointer"
        value={selectedUserId || ''}
        onChange={(e) => {
          const val = e.target.value;
          onSelectUser(val ? parseInt(val, 10) : null);
        }}
      >
        <option value="">All Authors</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
        </svg>
      </div>
    </div>
  );
};

export default FilterBar;

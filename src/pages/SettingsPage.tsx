import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Type, Phone, Trash2, User, Video, GripVertical } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Contact } from '../types';

// Sortable Item Component
const SortableContactItem = ({ contact, onDelete }: { contact: Contact, onDelete: (id: string) => void }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: contact.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative' as 'relative', // Type assertion for safer CSS
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between touch-none"
    >
      <div className="flex items-center gap-3">
        <button 
          {...attributes} 
          {...listeners} 
          className="text-gray-400 cursor-grab active:cursor-grabbing p-2 -ml-2 hover:text-teal-600 touch-none"
        >
          <GripVertical size={20} />
        </button>
        <div className="bg-red-50 p-3 rounded-full text-red-500">
          <User size={20} />
        </div>
        <div>
          <p className="font-bold text-gray-900">{contact.name}</p>
          <p className="text-sm text-gray-500">{contact.relation} • {contact.phone}</p>
        </div>
      </div>
      <button 
        onClick={() => onDelete(contact.id)}
        className="text-gray-300 hover:text-red-500 p-2"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { fontSize, setFontSize, contacts, addContact, deleteContact, sosCallMethod, setSosCallMethod, reorderContacts } = useApp();
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = contacts.findIndex((c) => c.id === active.id);
      const newIndex = contacts.findIndex((c) => c.id === over.id);
      
      reorderContacts(arrayMove(contacts, oldIndex, newIndex));
    }
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    addContact(newContact);
    setIsAddingContact(false);
    setNewContact({ name: '', phone: '', relation: '' });
  };

  return (
    <div className="p-4 space-y-8 pb-24">
      <h2 className="text-2xl font-bold text-gray-800">Settings</h2>

      {/* Font Size Section */}
      <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Type className="text-teal-600" /> Text Size
        </h3>
        <div className="space-y-4">
          <input 
            type="range" 
            min="100" 
            max="150" 
            step="10"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
          />
          <div className="flex justify-between text-gray-500 font-medium">
            <span className="text-sm">Normal</span>
            <span className="text-lg">Large</span>
            <span className="text-xl">Extra Large</span>
          </div>
          <div className="p-4 bg-stone-50 rounded-xl text-center">
            <p className="text-gray-800">Preview Text Size</p>
          </div>
        </div>
      </section>

      {/* SOS Method Section */}
      <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Phone className="text-red-500" /> SOS Call Method
        </h3>
        <div className="flex gap-4">
          <button
            onClick={() => setSosCallMethod('phone')}
            className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
              sosCallMethod === 'phone' 
                ? 'border-teal-600 bg-teal-50 text-teal-700' 
                : 'border-gray-100 bg-stone-50 text-gray-500'
            }`}
          >
            <Phone size={24} />
            <span className="font-bold">Phone Call</span>
          </button>
          <button
            onClick={() => setSosCallMethod('facetime')}
            className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
              sosCallMethod === 'facetime' 
                ? 'border-teal-600 bg-teal-50 text-teal-700' 
                : 'border-gray-100 bg-stone-50 text-gray-500'
            }`}
          >
            <Video size={24} />
            <span className="font-bold">FaceTime</span>
          </button>
        </div>
      </section>

      {/* Emergency Contacts Section */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Phone className="text-red-500" /> Emergency Contacts
          </h3>
          <button 
            onClick={() => setIsAddingContact(true)}
            className="text-teal-600 font-semibold text-sm"
          >
            + Add New
          </button>
        </div>

        <div className="space-y-3">
          <DndContext 
            sensors={sensors} 
            collisionDetection={closestCenter} 
            onDragEnd={handleDragEnd}
          >
            <SortableContext 
              items={contacts.map(c => c.id)} 
              strategy={verticalListSortingStrategy}
            >
              {contacts.map(contact => (
                <SortableContactItem 
                  key={contact.id} 
                  contact={contact} 
                  onDelete={deleteContact} 
                />
              ))}
            </SortableContext>
          </DndContext>

          {contacts.length === 0 && (
            <div className="text-center py-6 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
              <p>No emergency contacts added.</p>
              <p className="text-sm">Add someone to notify in emergencies.</p>
            </div>
          )}
        </div>
      </section>

      {isAddingContact && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl animate-slide-up">
            <h3 className="text-xl font-bold mb-4">Add Emergency Contact</h3>
            <form onSubmit={handleAddContact} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input 
                  required
                  value={newContact.name}
                  onChange={e => setNewContact({...newContact, name: e.target.value})}
                  className="w-full p-3 bg-stone-50 rounded-xl border-none"
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Relation</label>
                <input 
                  required
                  value={newContact.relation}
                  onChange={e => setNewContact({...newContact, relation: e.target.value})}
                  className="w-full p-3 bg-stone-50 rounded-xl border-none"
                  placeholder="Daughter"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input 
                  type="tel"
                  required
                  value={newContact.phone}
                  onChange={e => setNewContact({...newContact, phone: e.target.value})}
                  className="w-full p-3 bg-stone-50 rounded-xl border-none"
                  placeholder="555-0123"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsAddingContact(false)}
                  className="flex-1 p-3 bg-stone-100 rounded-xl font-semibold text-gray-700"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 p-3 bg-teal-600 text-white rounded-xl font-semibold shadow-lg shadow-teal-200"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

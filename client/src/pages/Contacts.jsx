import React, { useState, useEffect, useCallback } from 'react';
import { Users, Plus, Search, RefreshCcw, MoreHorizontal, Edit3, Mail, Phone, MapPin } from 'lucide-react';
import ContactModal from '../components/contacts/ContactModal';
import { fetchContactsList } from '../services/contactsService';
import SkeletonLoader from '../components/ui/SkeletonLoader';

const TYPE_MAP = {
  'customer': { label: 'عميل', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  'vendor': { label: 'مورد', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
  'both': { label: 'عميل و مورد', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' }
};

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);

  const PAGE_SIZE = 20;

  const loadContacts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchContactsList(page, PAGE_SIZE, search, typeFilter);
      setContacts(res.contacts || []);
      setTotalCount(res.totalCount || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadContacts();
    }, search ? 500 : 0);
    return () => clearTimeout(timer);
  }, [loadContacts, search]);

  const handleEdit = (contact) => {
    setEditingContact(contact);
    setModalOpen(true);
  };

  const handleCreateNew = () => {
    setEditingContact(null);
    setModalOpen(true);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card p-6 border-b-4 border-purple-500">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-3">
            <div className="p-3 bg-purple-500/20 rounded-2xl text-purple-400">
              <Users size={24} />
            </div>
            إدارة العملاء والموردين
          </h2>
          <p className="text-sm text-white/50 mt-1">تتبع جهات الاتصال التجارية والفواتير المرتبطة بهم.</p>
        </div>
        
        <button 
          onClick={handleCreateNew} 
          className="btn-primary flex items-center gap-2 py-3 px-6 shadow-glow"
          style={{ background: 'linear-gradient(135deg, #a855f7, #7e22ce)', boxShadow: '0 8px 32px rgba(168,85,247,0.3)' }}
        >
          <Plus size={18} /> إضافة جهة اتصال
        </button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input 
            type="text" 
            placeholder="ابحث باسم العميل أو رقم الجوال..." 
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pr-11 pl-4 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none transition-all"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        
        <div className="flex gap-2">
          <select 
            className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none appearance-none"
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
          >
            <option value="" className="bg-[#090e28]">الكل</option>
            <option value="customer" className="bg-[#090e28]">العملاء فقط</option>
            <option value="vendor" className="bg-[#090e28]">الموردين فقط</option>
          </select>

          <button onClick={loadContacts} className="p-3 bg-white/5 border border-white/10 rounded-2xl text-white/50 hover:text-white hover:bg-white/10 transition-colors">
            <RefreshCcw size={18} className={loading && !search ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-card p-5"><SkeletonLoader className="h-6 w-3/4 mb-4" /><SkeletonLoader className="h-4 w-1/2 mb-2" /><SkeletonLoader className="h-4 w-full" /></div>
          ))
        ) : contacts.length === 0 ? (
          <div className="col-span-full glass-card py-16 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 text-white/30 mb-4">
              <Users size={32} />
            </div>
            <p className="text-white/60 text-lg">لم يتم العثور على أي جهات اتصال.</p>
          </div>
        ) : (
          contacts.map(contact => {
             const typeObj = TYPE_MAP[contact.contact_type] || TYPE_MAP.customer;

             return (
               <div key={contact.id} className="glass-card p-5 relative overflow-hidden group transition-all duration-300 hover:border-purple-500/50 hover:-translate-y-1 block flex flex-col">
                 <div className="flex justify-between items-start mb-4">
                    <h3 className="font-bold text-white mb-1 truncate pr-2 text-lg">{contact.name_ar}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-md border ${typeObj.color}`}>
                       {typeObj.label}
                    </span>
                 </div>

                 <div className="space-y-2 mb-4 flex-1">
                   {contact.phone && (
                     <div className="flex items-center gap-2 text-xs text-white/60">
                       <Phone size={14} className="text-white/30" /> <span dir="ltr">{contact.phone}</span>
                     </div>
                   )}
                   {contact.email && (
                     <div className="flex items-center gap-2 text-xs text-white/60">
                       <Mail size={14} className="text-white/30" /> <span className="truncate">{contact.email}</span>
                     </div>
                   )}
                   {contact.address && (
                     <div className="flex items-center gap-2 text-xs text-white/60">
                       <MapPin size={14} className="text-white/30" /> <span className="truncate">{contact.address}</span>
                     </div>
                   )}
                 </div>

                 <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-auto">
                   <button onClick={() => handleEdit(contact)} className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors">
                     <Edit3 size={14} /> تعديل البيانات
                   </button>
                 </div>
               </div>
             )
          })
        )}
      </div>

      <ContactModal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)} 
        onSuccess={() => loadContacts()} 
        initialData={editingContact}
      />
    </div>
  );
}

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { 
  Bold, Italic, List, ListOrdered, Quote, 
  Image as ImageIcon, Link as LinkIcon, Heading1, Heading2 
} from 'lucide-react';
import api from '../services/api';

interface EditorProps {
  content: any;
  onChange: (json: any, html: string) => void;
}

const Editor: React.FC<EditorProps> = ({ content, onChange }) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link.configure({
        openOnClick: false,
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getJSON(), editor.getHTML());
    },
  });

  if (!editor) return null;

  const addImage = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const formData = new FormData();
        formData.append('image', file);

        try {
          const res = await api.post('/upload', formData);
          editor.chain().focus().setImage({ src: res.data.url }).run();
        } catch (error) {
          alert('Error subiendo imagen');
        }
      }
    };
    
    input.click();
  };

  const setLink = () => {
    const url = window.prompt('URL del enlace:');
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const MenuButton = ({ onClick, isActive, children, title }: any) => (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      title={title}
      className={`p-2 rounded hover:bg-gray-100 transition-colors ${
        isActive ? 'bg-primary-50 text-primary-600' : 'text-gray-600'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white focus-within:ring-2 focus-within:ring-primary-100 focus-within:border-primary-400 transition-all">
      <div className="flex flex-wrap gap-1 p-2 border-b border-gray-100 bg-gray-50/50">
        <MenuButton 
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          isActive={editor.isActive('heading', { level: 1 })}
          title="Título Principal"
        >
          <Heading1 size={20} />
        </MenuButton>
        <MenuButton 
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive('heading', { level: 2 })}
          title="Subtítulo"
        >
          <Heading2 size={20} />
        </MenuButton>
        
        <div className="w-px h-8 bg-gray-200 mx-1"></div>
        
        <MenuButton 
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          title="Negrita"
        >
          <Bold size={20} />
        </MenuButton>
        <MenuButton 
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          title="Cursiva"
        >
          <Italic size={20} />
        </MenuButton>
        
        <div className="w-px h-8 bg-gray-200 mx-1"></div>

        <MenuButton 
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          title="Lista de puntos"
        >
          <List size={20} />
        </MenuButton>
        <MenuButton 
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          title="Lista numerada"
        >
          <ListOrdered size={20} />
        </MenuButton>
        <MenuButton 
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive('blockquote')}
          title="Cita"
        >
          <Quote size={20} />
        </MenuButton>

        <div className="w-px h-8 bg-gray-200 mx-1"></div>

        <MenuButton onClick={setLink} isActive={editor.isActive('link')} title="Enlace">
          <LinkIcon size={20} />
        </MenuButton>
        <MenuButton onClick={addImage} title="Subir Imagen">
          <ImageIcon size={20} />
        </MenuButton>
      </div>
      
      <EditorContent editor={editor} className="bg-white prose prose-primary max-w-none" />
    </div>
  );
};

export default Editor;

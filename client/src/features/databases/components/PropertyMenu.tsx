import { useState, useEffect } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Type,
  AlignLeft,
  Hash,
  ChevronDownSquare,
  ListPlus,
  Calendar,
  CheckSquare,
  Link,
  Mail,
  Phone,
  Trash,
} from 'lucide-react';
import type { PropertyType } from '../types';

export const PROPERTY_TYPES = [
  { value: 'TITLE', label: 'Titre', icon: Type },
  { value: 'TEXT', label: 'Texte', icon: AlignLeft },
  { value: 'NUMBER', label: 'Nombre', icon: Hash },
  { value: 'SELECT', label: 'Sélection', icon: ChevronDownSquare },
  { value: 'MULTI_SELECT', label: 'Sélection multiple', icon: ListPlus },
  { value: 'DATE', label: 'Date', icon: Calendar },
  { value: 'CHECKBOX', label: 'Case à cocher', icon: CheckSquare },
  { value: 'URL', label: 'URL', icon: Link },
  { value: 'EMAIL', label: 'E-mail', icon: Mail },
  { value: 'PHONE', label: 'Téléphone', icon: Phone },
] as const;

interface PropertyMenuProps {
  mode: 'create' | 'edit';
  initialName?: string;
  initialType?: PropertyType;
  onSave: (name: string, type: PropertyType) => void;
  onDelete?: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
}

export function PropertyMenu({
  mode,
  initialName = '',
  initialType = 'TEXT' as PropertyType,
  onSave,
  onDelete,
  isOpen,
  onOpenChange,
  trigger,
}: PropertyMenuProps) {
  const [name, setName] = useState(initialName);
  const [type, setType] = useState<PropertyType>(initialType);

  useEffect(() => {
    if (isOpen) {
      setName(initialName || '');
      setType(initialType || 'TEXT');
    }
  }, [isOpen, initialName, initialType]);

  const handleSaveType = (newType: PropertyType) => {
    setType(newType);
    onSave(name || 'Nouvelle propriété', newType);
    onOpenChange(false);
  };

  const handleNameBlur = () => {
    if (name !== initialName && name.trim() !== '') {
      onSave(name, type);
    }
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleNameBlur();
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-64 p-2 flex flex-col gap-2" align="start">
        <Input
          placeholder="Nom de la propriété"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={handleNameBlur}
          onKeyDown={handleNameKeyDown}
          autoFocus={mode === 'create'}
          className="h-8 text-sm"
        />

        <Command className="border rounded-md shadow-none">
          <CommandInput placeholder="Type de propriété..." className="h-8 text-xs" />
          <CommandList className="max-h-48">
            <CommandEmpty>Aucun type trouvé.</CommandEmpty>
            <CommandGroup>
              {PROPERTY_TYPES.map((pt) => {
                const Icon = pt.icon;
                return (
                  <CommandItem
                    key={pt.value}
                    value={pt.label}
                    onSelect={() => handleSaveType(pt.value as PropertyType)}
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <span className="flex-1">{pt.label}</span>
                    {type === pt.value && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>

        {mode === 'edit' && initialType !== 'TITLE' && onDelete && (
          <Button
            variant="ghost"
            className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 h-8 px-2 text-sm"
            onClick={() => {
              onDelete();
              onOpenChange(false);
            }}
          >
            <Trash className="w-4 h-4 mr-2" />
            Supprimer la propriété
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

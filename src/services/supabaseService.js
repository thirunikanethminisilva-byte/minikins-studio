import { supabase } from '../lib/supabase';

// --- Auth ---
export const signIn = async (email, password) => {
    return await supabase.auth.signInWithPassword({ email, password });
};

export const signOut = async () => {
    return await supabase.auth.signOut();
};

export const getSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
};

// --- Authorization (Admins Gate) ---
export const isAdmin = async (userId) => {
    if (!userId) return false;
    const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', userId).single();
    if (error || !data) return false;
    return true;
};

// --- Storage Upload ---
export const uploadImage = async (file, bucket, path) => {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: '3600',
        upsert: false
    });
    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(path);
    return publicUrl;
};

// --- Products ---
export const fetchProducts = async (isAdminView = false) => {
    let query = supabase
        .from('products')
        .select(`
            *,
            category:categories(id, name, slug)
        `);

    // Admin sees all, Public sees active only
    if (!isAdminView) {
        query = query.eq('is_active', true);
    }

    // Default sorting
    query = query.order('sort_order', { ascending: true }).order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;
    return data;
};

export const fetchProduct = async (id) => {
    const { data, error } = await supabase
        .from('products')
        .select(`*, category:categories(id, name, slug)`)
        .eq('id', id)
        .single();
    if (error) throw error;
    return data;
};

export const createProduct = async (product) => {
    // Ensure category is just ID for insert if it's an object
    const payload = { ...product };
    if (payload.category && typeof payload.category === 'object') {
        payload.category_id = payload.category.id;
        delete payload.category;
    }
    const { data, error } = await supabase.from('products').insert(payload).select();
    if (error) throw error;
    return data[0];
};

export const updateProduct = async (id, updates) => {
    const payload = { ...updates };
    if (payload.category && typeof payload.category === 'object') {
        payload.category_id = payload.category.id;
        delete payload.category;
    }
    const { data, error } = await supabase.from('products').update(payload).eq('id', id).select();
    if (error) throw error;
    return data[0];
};

// --- Categories ---
export const fetchCategories = async () => {
    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });
    if (error) throw error;
    return data;
};

export const createCategory = async (category) => {
    const { data, error } = await supabase.from('categories').insert(category).select();
    if (error) throw error;
    return data[0];
};

export const updateCategory = async (id, updates) => {
    const { data, error } = await supabase.from('categories').update(updates).eq('id', id).select();
    if (error) throw error;
    return data[0];
};

export const deleteCategory = async (id) => {
    // Check usage first
    const { count } = await supabase.from('products').select('*', { count: 'exact', head: true }).eq('category_id', id);
    if (count > 0) throw new Error("Cannot delete category: It has associated products.");

    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
};

// --- Galleries ---
export const fetchGalleries = async (isAdminView = false) => {
    let query = supabase.from('galleries').select('*');

    if (!isAdminView) {
        query = query.eq('is_active', true);
    }

    query = query.order('sort_order', { ascending: true }).order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;
    return data;
};

export const fetchGallery = async (id) => {
    const { data, error } = await supabase.from('galleries').select('*').eq('id', id).single();
    if (error) throw error;
    return data;
};

export const createGallery = async (gallery) => {
    const { data, error } = await supabase.from('galleries').insert(gallery).select();
    if (error) throw error;
    return data[0];
};

export const updateGallery = async (id, updates) => {
    const { data, error } = await supabase.from('galleries').update(updates).eq('id', id).select();
    if (error) throw error;
    return data[0];
};

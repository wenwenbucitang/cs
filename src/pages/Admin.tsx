import { useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/contexts/i18n-context";
import { trpc } from "@/providers/trpc-client";
import { ArrowLeft, Users, Mail, MessageSquare, Bot, Shield, User } from "lucide-react";

export default function Admin() {
  const { user, isAuthenticated, isAdmin, isLoading } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !isAdmin)) {
      navigate("/");
    }
  }, [isLoading, isAuthenticated, isAdmin, navigate]);

  const { data: stats } = trpc.admin.stats.useQuery(undefined, {
    enabled: isAdmin,
  });

  const { data: contactList } = trpc.contact.list.useQuery(undefined, {
    enabled: isAdmin,
  });

  const { data: userList } = trpc.admin.users.useQuery(undefined, {
    enabled: isAdmin,
  });

  const { data: guestbookList } = trpc.guestbook.list.useQuery(undefined, {
    enabled: isAdmin,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center">
        <div className="text-white/50 text-sm">{t("admin.loading")}</div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const statCards = [
    { label: t("admin.totalUsers"), value: stats?.totalUsers ?? 0, icon: Users, color: "#C4A77D" },
    { label: t("admin.contacts"), value: stats?.contacts ?? 0, icon: Mail, color: "#D16D5B" },
    { label: t("admin.guestbook"), value: stats?.guestbookEntries ?? 0, icon: MessageSquare, color: "#C4975A" },
    { label: t("admin.chatMessages"), value: stats?.chatMessages ?? 0, icon: Bot, color: "#6B8E9B" },
  ];

  return (
    <div className="min-h-screen bg-[#141414]">
      {/* Header */}
      <header className="border-b border-white/10 py-4 px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-white/50 hover:text-white transition-colors">
              <ArrowLeft size={18} />
            </Link>
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-[#C4A77D]" />
              <span className="text-white text-sm font-medium">{t("admin.dashboard")}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <User size={14} className="text-white/50" />
            <span className="text-white/50 text-xs">{user?.name}</span>
          </div>
        </div>
      </header>

      <div className="p-8 max-w-7xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className="glass-panel p-5 rounded"
            >
              <div className="flex items-center gap-3 mb-3">
                <stat.icon size={16} style={{ color: stat.color }} />
                <span className="text-white/50 text-[10px] uppercase tracking-wide">{stat.label}</span>
              </div>
              <div className="text-white text-2xl font-light">{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact Submissions */}
          <div>
            <h3 className="text-white text-sm font-medium mb-4 flex items-center gap-2">
              <Mail size={14} className="text-[#D16D5B]" />
              {t("admin.contactSubmissions")}
            </h3>
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {contactList?.map((contact) => (
                <div key={contact.id} className="glass-panel p-4 rounded">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-white text-xs font-medium">{contact.name}</span>
                      <span className="text-white/40 text-[10px] ml-2">{contact.email}</span>
                    </div>
                    <span className="text-white/30 text-[10px]">
                      {new Date(contact.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-[#C4A77D] text-[10px] uppercase tracking-wide">{contact.subject}</span>
                  <p className="text-white/60 text-xs mt-2 line-clamp-2">{contact.message}</p>
                </div>
              ))}
              {!contactList?.length && (
                <p className="text-white/30 text-xs italic">{t("admin.noContacts")}</p>
              )}
            </div>
          </div>

          {/* Users + Guestbook */}
          <div className="space-y-8">
            {/* Users */}
            <div>
              <h3 className="text-white text-sm font-medium mb-4 flex items-center gap-2">
                <Users size={14} className="text-[#C4A77D]" />
                {t("admin.users")}
              </h3>
              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                {userList?.map((u) => (
                  <div key={`${u.type}-${u.id}`} className="glass-panel p-3 rounded flex items-center justify-between">
                    <div>
                      <span className="text-white text-xs">{u.name || "—"}</span>
                      <span className="text-white/30 text-[10px] ml-2">{u.email || "—"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[10px] px-2 py-0.5 rounded"
                        style={{
                          background: u.role === "admin" ? "rgba(196,167,125,0.2)" : "rgba(255,255,255,0.05)",
                          color: u.role === "admin" ? "#C4A77D" : "rgba(255,255,255,0.5)",
                        }}
                      >
                        {u.role}
                      </span>
                      <span className="text-white/30 text-[10px]">{u.type}</span>
                    </div>
                  </div>
                ))}
                {!userList?.length && (
                  <p className="text-white/30 text-xs italic">{t("admin.noUsers")}</p>
                )}
              </div>
            </div>

            {/* Guestbook Entries */}
            <div>
              <h3 className="text-white text-sm font-medium mb-4 flex items-center gap-2">
                <MessageSquare size={14} className="text-[#C4975A]" />
                {t("admin.guestbookEntries")}
              </h3>
              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                {guestbookList?.map((entry) => (
                  <div key={entry.id} className="glass-panel p-3 rounded">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white text-xs">{entry.name}</span>
                      <span className="text-white/30 text-[10px]">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-white/50 text-xs line-clamp-2">{entry.message}</p>
                  </div>
                ))}
                {!guestbookList?.length && (
                  <p className="text-white/30 text-xs italic">{t("admin.noEntries")}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
